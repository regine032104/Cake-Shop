<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Category;
use App\Models\ContactMessage;
use App\Models\CustomCakeRequest;
use App\Models\InventoryItem;
use App\Models\Review;
use App\Models\Setting;
use App\Models\User;
use App\Models\Voucher;
use App\Services\ShopSettings;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

/**
 * Smaller admin modules: categories, customers, custom requests, inventory,
 * vouchers, reviews, contact messages and settings / website content.
 */
class ManagementController extends Controller
{
    // ---- Categories ------------------------------------------------------
    public function categories()
    {
        return response()->json(Category::withCount('products')->orderBy('sort_order')->get());
    }

    public function saveCategory(Request $request, ?Category $category = null)
    {
        $data = $request->validate([
            'name' => 'required|string|max:100',
            'slug' => ['nullable', 'alpha_dash', 'max:100', Rule::unique('categories', 'slug')->ignore($category?->exists ? $category->id : null)],
            'description' => 'nullable|string|max:500',
            'image_url' => 'nullable|string|max:500',
            'sort_order' => 'nullable|integer|min:0',
            'is_active' => 'boolean',
        ]);
        $data['slug'] = ($data['slug'] ?? null) ?: Str::slug($data['name']);
        $data['sort_order'] = $data['sort_order'] ?? 0;

        if ($category?->exists) {
            $category->update($data);

            return response()->json($category);
        }

        return response()->json(Category::create($data), 201);
    }

    public function deleteCategory(Category $category)
    {
        abort_if($category->products()->exists(), 422, 'Move or delete the products in this category first.');
        $category->delete();

        return response()->json(['message' => 'Category deleted.']);
    }

    // ---- Customers -------------------------------------------------------
    public function customers(Request $request)
    {
        $query = User::where('role', 'customer')
            ->withCount('orders')
            ->withSum(['orders as lifetime_value' => fn ($q) => $q->where('status', '!=', 'cancelled')], 'total');

        if ($q = $request->input('q')) {
            $like = '%' . mb_strtolower($q) . '%';
            $query->where(fn ($w) => $w->whereRaw('LOWER(first_name) LIKE ?', [$like])
                ->orWhereRaw('LOWER(last_name) LIKE ?', [$like])
                ->orWhereRaw('LOWER(email) LIKE ?', [$like]));
        }

        return response()->json($query->latest()->paginate(20));
    }

    public function customer(User $user)
    {
        return response()->json([
            'user' => $user,
            'orders' => $user->orders()->latest()->limit(20)->get(),
        ]);
    }

    public function updateCustomer(Request $request, User $user)
    {
        abort_if($user->isAdmin(), 422, 'Admin accounts are managed separately.');
        $data = $request->validate(['is_active' => 'required|boolean']);
        $user->forceFill($data)->save();
        if (! $data['is_active']) {
            $user->tokens()->delete();
        }

        return response()->json(['user' => $user]);
    }

    // ---- Custom cake requests -------------------------------------------
    public function customRequests(Request $request)
    {
        $query = CustomCakeRequest::query();
        if ($s = $request->input('status')) {
            $query->where('status', $s);
        }

        return response()->json($query->latest()->paginate(15));
    }

    public function updateCustomRequest(Request $request, CustomCakeRequest $customRequest)
    {
        $data = $request->validate([
            'status' => ['required', Rule::in(CustomCakeRequest::STATUSES)],
            'quoted_price' => 'nullable|numeric|min:0',
            'admin_notes' => 'nullable|string|max:2000',
        ]);
        $customRequest->update($data);

        return response()->json($customRequest);
    }

    // ---- Inventory -------------------------------------------------------
    public function inventory()
    {
        return response()->json(InventoryItem::orderBy('category')->orderBy('name')->get());
    }

    public function saveInventory(Request $request, ?InventoryItem $item = null)
    {
        $data = $request->validate([
            'name' => 'required|string|max:120',
            'category' => 'required|in:ingredient,packaging,decoration',
            'unit' => 'required|string|max:20',
            'quantity' => 'required|numeric|min:0',
            'reorder_level' => 'required|numeric|min:0',
            'cost_per_unit' => 'nullable|numeric|min:0',
            'supplier' => 'nullable|string|max:120',
        ]);

        if ($item?->exists) {
            $item->update($data);

            return response()->json($item);
        }

        return response()->json(InventoryItem::create($data), 201);
    }

    public function deleteInventory(InventoryItem $item)
    {
        $item->delete();

        return response()->json(['message' => 'Item removed.']);
    }

    // ---- Vouchers --------------------------------------------------------
    public function vouchers()
    {
        return response()->json(Voucher::latest()->get());
    }

    public function saveVoucher(Request $request, ?Voucher $voucher = null)
    {
        $data = $request->validate([
            'code' => ['required', 'string', 'max:40', 'regex:/^[A-Za-z0-9_-]+$/', Rule::unique('vouchers', 'code')->ignore($voucher?->exists ? $voucher->id : null)],
            'description' => 'nullable|string|max:200',
            'type' => 'required|in:percent,fixed,free_delivery',
            'value' => 'required|numeric|min:0|max:100000',
            'min_spend' => 'nullable|numeric|min:0',
            'max_uses' => 'nullable|integer|min:1',
            'starts_at' => 'nullable|date',
            'ends_at' => 'nullable|date|after_or_equal:starts_at',
            'is_active' => 'boolean',
        ]);
        $data['code'] = Str::upper($data['code']);
        $data['min_spend'] = $data['min_spend'] ?? 0;
        abort_if($data['type'] === 'percent' && $data['value'] > 100, 422, 'A percentage discount cannot exceed 100%.');

        if ($voucher?->exists) {
            $voucher->update($data);

            return response()->json($voucher);
        }

        return response()->json(Voucher::create($data), 201);
    }

    public function deleteVoucher(Voucher $voucher)
    {
        $voucher->delete();

        return response()->json(['message' => 'Voucher deleted.']);
    }

    // ---- Reviews ---------------------------------------------------------
    public function reviews(Request $request)
    {
        $query = Review::with('product:id,name,slug');
        if ($s = $request->input('status')) {
            $query->where('status', $s);
        }

        return response()->json($query->latest()->paginate(20));
    }

    public function updateReview(Request $request, Review $review)
    {
        $review->update($request->validate(['status' => 'required|in:pending,approved,rejected']));
        $review->product?->recalculateRating();

        return response()->json($review);
    }

    public function deleteReview(Review $review)
    {
        $product = $review->product;
        $review->delete();
        $product?->recalculateRating();

        return response()->json(['message' => 'Review deleted.']);
    }

    // ---- Contact messages ------------------------------------------------
    public function messages()
    {
        return response()->json(ContactMessage::latest()->paginate(20));
    }

    public function updateMessage(Request $request, ContactMessage $message)
    {
        $message->update($request->validate(['status' => 'required|in:new,read,archived']));

        return response()->json($message);
    }

    // ---- Business settings & website content ----------------------------
    public function settings()
    {
        return response()->json([
            'business' => ShopSettings::get('business'),
            'payments' => ShopSettings::get('payments'),
            'content' => ShopSettings::get('content'),
        ]);
    }

    public function updateSettings(Request $request, string $group)
    {
        abort_unless(in_array($group, ['business', 'payments', 'content'], true), 404);

        $rules = match ($group) {
            'business' => [
                'store_name' => 'required|string|max:80',
                'tagline' => 'nullable|string|max:120',
                'email' => 'required|email',
                'phone' => 'nullable|string|max:30',
                'address' => 'nullable|string|max:255',
                'hours' => 'nullable|string|max:120',
                'delivery_fee' => 'required|numeric|min:0',
                'free_delivery_threshold' => 'required|numeric|min:0',
                'delivery_areas' => 'nullable|string|max:255',
                'instagram' => 'nullable|url',
                'facebook' => 'nullable|url',
                'tiktok' => 'nullable|url',
            ],
            'payments' => [
                '*' => 'array',
                '*.enabled' => 'boolean',
                '*.label' => 'nullable|string|max:60',
                '*.account_name' => 'nullable|string|max:120',
                '*.account_number' => 'nullable|string|max:60',
                '*.bank' => 'nullable|string|max:80',
                '*.instructions' => 'nullable|string|max:400',
            ],
            'content' => [
                'announcement' => 'nullable|string|max:200',
                'hero_title' => 'required|string|max:120',
                'hero_subtitle' => 'nullable|string|max:300',
                'about_title' => 'nullable|string|max:120',
                'about_body' => 'nullable|string|max:2000',
            ],
        };

        $data = $request->validate($rules);
        if ($group === 'payments') {
            $data = array_intersect_key($data, array_flip(['cod', 'gcash', 'maya', 'bank_transfer']));
        }
        Setting::put($group, $data);

        return response()->json(ShopSettings::get($group));
    }
}
