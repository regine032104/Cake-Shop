<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Controllers\MediaController;
use App\Models\Product;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class ProductController extends Controller
{
    public function index(Request $request)
    {
        $query = Product::with('category:id,name');
        if ($q = $request->input('q')) {
            $query->whereRaw('LOWER(name) LIKE ?', ['%' . mb_strtolower($q) . '%']);
        }
        if ($c = $request->input('category_id')) {
            $query->where('category_id', $c);
        }
        if ($a = $request->input('availability')) {
            $query->where('availability', $a);
        }

        return response()->json($query->orderByDesc('id')->paginate($request->integer('per_page', 20)));
    }

    public function show(Product $product)
    {
        return response()->json($product->load('category'));
    }

    public function store(Request $request)
    {
        $data = $this->validated($request);
        abort_if(Product::where('slug', $data['slug'])->exists(), 422, 'A product with this URL slug already exists.');

        return response()->json(Product::create($data), 201);
    }

    public function update(Request $request, Product $product)
    {
        $product->update($this->validated($request, $product));

        return response()->json($product->fresh('category'));
    }

    public function destroy(Product $product)
    {
        // Past orders keep their own name/price snapshot; product_id simply becomes null.
        $product->delete();

        return response()->json(['message' => 'Product deleted.']);
    }

    public function uploadImage(Request $request)
    {
        $max = (int) config('shop.max_upload_kb');
        $request->validate([
            'file' => "required|file|image|mimetypes:image/jpeg,image/png,image/webp|max:{$max}",
        ]);
        $media = MediaController::persist($request->file('file'), 'product', $request->user()->id);

        return response()->json(['url' => $media->url()], 201);
    }

    private function validated(Request $request, ?Product $product = null): array
    {
        $data = $request->validate([
            'name' => 'required|string|max:150',
            'slug' => ['nullable', 'string', 'max:160', 'alpha_dash', Rule::unique('products', 'slug')->ignore($product?->id)],
            'category_id' => 'nullable|integer|exists:categories,id',
            'tagline' => 'nullable|string|max:200',
            'description' => 'required|string|max:5000',
            'price' => 'required|numeric|min:0|max:500000',
            'compare_at_price' => 'nullable|numeric|min:0|max:500000',
            'sizes' => 'nullable|array|max:8',
            'sizes.*.label' => 'required|string|max:40',
            'sizes.*.servings' => 'nullable|string|max:40',
            'sizes.*.price' => 'required|numeric|min:0',
            'flavors' => 'nullable|array|max:15',
            'flavors.*' => 'string|max:80',
            'ingredients' => 'nullable|string|max:2000',
            'allergens' => 'nullable|array',
            'allergens.*' => 'string|max:40',
            'servings' => 'nullable|string|max:60',
            'prep_time_hours' => 'nullable|integer|min:1|max:720',
            'lead_time_days' => 'nullable|integer|min:0|max:60',
            'availability' => ['required', Rule::in(Product::AVAILABILITY)],
            'stock' => 'nullable|integer|min:0|max:100000',
            'occasions' => 'nullable|array',
            'occasions.*' => 'string|max:40',
            'styles' => 'nullable|array',
            'styles.*' => 'string|max:40',
            'customization' => 'nullable|array',
            'images' => 'nullable|array|max:8',
            'images.*.url' => 'required|string|max:500',
            'images.*.alt' => 'nullable|string|max:200',
            'images.*.credit' => 'nullable|string|max:200',
            'collection' => 'nullable|string|max:60',
            'is_featured' => 'boolean',
            'is_bestseller' => 'boolean',
            'is_signature' => 'boolean',
            'is_seasonal' => 'boolean',
            'is_active' => 'boolean',
        ]);

        $data['slug'] = ($data['slug'] ?? null) ?: Str::slug($data['name']);
        $data['prep_time_hours'] = $data['prep_time_hours'] ?? 24;
        $data['lead_time_days'] = $data['lead_time_days'] ?? 2;

        // Only our own media endpoint or https image hosts are accepted.
        foreach ($data['images'] ?? [] as $image) {
            abort_unless(
                str_starts_with($image['url'], '/api/media/') || str_starts_with($image['url'], 'https://'),
                422,
                'Image URLs must be uploaded files or https links.'
            );
        }

        return $data;
    }
}
