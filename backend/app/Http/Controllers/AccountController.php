<?php

namespace App\Http\Controllers;

use App\Models\Celebration;
use App\Models\Media;
use App\Models\MoodboardItem;
use App\Models\Product;
use App\Support\Sql;
use Illuminate\Http\Request;

/** Wishlist, Cake Moodboard and Celebration Planner for signed-in customers. */
class AccountController extends Controller
{
    // ---- Wishlist -------------------------------------------------------
    public function wishlist(Request $request)
    {
        return response()->json(
            $request->user()->wishlist()->with('product.category:id,name,slug')->latest()->get()
                ->pluck('product')->filter()->values()
        );
    }

    public function addWishlist(Request $request)
    {
        $data = $request->validate(['product_id' => 'required|integer|exists:products,id']);
        $request->user()->wishlist()->firstOrCreate($data);

        return response()->json(['ids' => $request->user()->wishlist()->pluck('product_id')], 201);
    }

    /** Merge a guest wishlist (saved in the browser) into the account after sign-in. */
    public function syncWishlist(Request $request)
    {
        $data = $request->validate(['ids' => 'array|max:200', 'ids.*' => 'integer']);
        $valid = Product::whereIn('id', $data['ids'] ?? [])->pluck('id');
        foreach ($valid as $id) {
            $request->user()->wishlist()->firstOrCreate(['product_id' => $id]);
        }

        return response()->json(['ids' => $request->user()->wishlist()->pluck('product_id')]);
    }

    public function removeWishlist(Request $request, int $productId)
    {
        $request->user()->wishlist()->where('product_id', $productId)->delete();

        return response()->json(['ids' => $request->user()->wishlist()->pluck('product_id')]);
    }

    // ---- Moodboard ------------------------------------------------------
    public function moodboard(Request $request)
    {
        return response()->json($request->user()->moodboard()->latest()->get());
    }

    public function addMoodboard(Request $request)
    {
        $data = $request->validate([
            'type' => 'required|in:product,palette,style,image,note',
            'title' => 'nullable|string|max:120',
            'data' => 'nullable|array',
            'media_id' => 'nullable|uuid',
        ]);
        if (! empty($data['media_id'])) {
            $owned = Media::whereKey($data['media_id'])->where(fn ($q) => $q->whereNull('user_id')->orWhere('user_id', $request->user()->id))->exists();
            abort_unless($owned, 422, 'That image could not be found.');
        }
        abort_if($request->user()->moodboard()->count() >= 100, 422, 'Your moodboard is full — remove a few pins first.');

        return response()->json($request->user()->moodboard()->create($data), 201);
    }

    public function removeMoodboard(Request $request, MoodboardItem $item)
    {
        abort_unless($item->user_id === $request->user()->id, 404);
        $item->delete();

        return response()->json(['message' => 'Removed from your moodboard.']);
    }

    // ---- Celebration planner --------------------------------------------
    public function celebrations(Request $request)
    {
        $items = $request->user()->celebrations()->orderBy('date')->get()->map(function (Celebration $c) {
            $next = $c->date->copy();
            if ($c->repeats_yearly) {
                $next->year(now()->year);
                if ($next->isPast() && ! $next->isToday()) {
                    $next->addYear();
                }
            }
            $c->setAttribute('next_date', $next->toDateString());
            $c->setAttribute('days_until', (int) now()->startOfDay()->diffInDays($next, false));

            return $c;
        })->sortBy('days_until')->values();

        return response()->json($items);
    }

    public function saveCelebration(Request $request, ?Celebration $celebration = null)
    {
        if ($celebration?->exists) {
            abort_unless($celebration->user_id === $request->user()->id, 404);
        }
        $data = $request->validate([
            'title' => 'required|string|max:120',
            'occasion' => 'required|string|max:30',
            'date' => 'required|date',
            'recipient' => 'nullable|string|max:120',
            'guests' => 'nullable|integer|min:1|max:500',
            'repeats_yearly' => 'boolean',
            'notes' => 'nullable|string|max:500',
        ]);

        $isUpdate = (bool) $celebration?->exists;
        $model = $isUpdate
            ? tap($celebration)->update($data)
            : $request->user()->celebrations()->create($data);

        return response()->json($model, $isUpdate ? 200 : 201);
    }

    public function deleteCelebration(Request $request, Celebration $celebration)
    {
        abort_unless($celebration->user_id === $request->user()->id, 404);
        $celebration->delete();

        return response()->json(['message' => 'Celebration removed.']);
    }

    public function celebrationIdeas(Request $request, Celebration $celebration)
    {
        abort_unless($celebration->user_id === $request->user()->id, 404);
        $occasion = mb_strtolower($celebration->occasion);

        $products = Product::active()
            ->whereRaw(Sql::jsonText('occasions') . ' LIKE ?', ['%"' . $occasion . '"%'])
            ->orderByDesc('is_bestseller')->orderByDesc('rating')
            ->limit(4)->get();

        return response()->json($products);
    }
}
