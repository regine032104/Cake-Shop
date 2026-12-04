<?php

namespace App\Http\Controllers;

use App\Models\Category;
use App\Models\Product;
use App\Models\Review;
use App\Services\ShopSettings;
use App\Support\Sql;
use Illuminate\Http\Request;

class CatalogController extends Controller
{
    public function settings()
    {
        return response()->json(ShopSettings::publicPayload());
    }

    public function builderOptions()
    {
        return response()->json(config('cake_builder'));
    }

    public function categories()
    {
        $categories = Category::where('is_active', true)
            ->withCount(['products' => fn ($q) => $q->where('is_active', true)])
            ->orderBy('sort_order')
            ->get();

        // Cover image: the category's own image, otherwise its most popular cake's first photo.
        $covers = Product::active()
            ->whereIn('category_id', $categories->pluck('id'))
            ->orderByDesc('is_featured')->orderByDesc('sold_count')
            ->get(['id', 'category_id', 'images'])
            ->groupBy('category_id')
            ->map(fn ($group) => $group->first()->images[0] ?? null);

        return response()->json($categories->map(function (Category $c) use ($covers) {
            $cover = $covers[$c->id] ?? null;
            $c->setAttribute('cover', $c->image_url ? ['url' => $c->image_url, 'alt' => $c->name] : $cover);

            return $c;
        }));
    }

    public function products(Request $request)
    {
        $request->validate([
            'q' => 'nullable|string|max:100',
            'category' => 'nullable|string|max:60',
            'occasion' => 'nullable|string|max:40',
            'collection' => 'nullable|string|max:40',
            'flavor' => 'nullable|string|max:60',
            'min' => 'nullable|numeric|min:0',
            'max' => 'nullable|numeric|min:0',
            'sort' => 'nullable|in:featured,newest,price_asc,price_desc,popular,rating',
            'per_page' => 'nullable|integer|min:1|max:60',
            'ids' => 'nullable|string|max:500',
        ]);

        $query = Product::active()->with('category:id,name,slug');

        if ($term = $request->input('q')) {
            $like = '%' . mb_strtolower($term) . '%';
            $query->where(function ($q) use ($like) {
                $q->whereRaw('LOWER(name) LIKE ?', [$like])
                    ->orWhereRaw('LOWER(description) LIKE ?', [$like])
                    ->orWhereRaw('LOWER(tagline) LIKE ?', [$like])
                    ->orWhereRaw(Sql::jsonText('flavors') . ' LIKE ?', [$like]);
            });
        }
        if ($slug = $request->input('category')) {
            $query->whereHas('category', fn ($q) => $q->where('slug', $slug));
        }
        if ($occasion = $request->input('occasion')) {
            $query->whereRaw(Sql::jsonText('occasions') . ' LIKE ?', ['%"' . mb_strtolower($occasion) . '"%']);
        }
        if ($flavor = $request->input('flavor')) {
            $query->whereRaw(Sql::jsonText('flavors') . ' LIKE ?', ['%' . mb_strtolower($flavor) . '%']);
        }
        if ($collection = $request->input('collection')) {
            match ($collection) {
                'signature' => $query->where('is_signature', true),
                'seasonal' => $query->where('is_seasonal', true),
                'bestsellers' => $query->where('is_bestseller', true),
                'featured' => $query->where('is_featured', true),
                default => $query->where('collection', $collection),
            };
        }
        if ($request->filled('min')) {
            $query->where('price', '>=', $request->input('min'));
        }
        if ($request->filled('max')) {
            $query->where('price', '<=', $request->input('max'));
        }
        if ($ids = $request->input('ids')) {
            $query->whereIn('id', array_filter(array_map('intval', explode(',', $ids))));
        }

        match ($request->input('sort', 'featured')) {
            'newest' => $query->latest('id'),
            'price_asc' => $query->orderBy('price'),
            'price_desc' => $query->orderByDesc('price'),
            'popular' => $query->orderByDesc('sold_count'),
            'rating' => $query->orderByDesc('rating')->orderByDesc('reviews_count'),
            default => $query->orderByDesc('is_featured')->orderByDesc('is_bestseller')->orderBy('id'),
        };

        return response()->json($query->paginate($request->integer('per_page', 24)));
    }

    public function product(string $slug)
    {
        $product = Product::active()->with('category:id,name,slug')->where('slug', $slug)->firstOrFail();

        $related = Product::active()
            ->where('id', '!=', $product->id)
            ->where(function ($q) use ($product) {
                $q->where('category_id', $product->category_id);
                foreach (array_slice($product->occasions ?? [], 0, 2) as $occasion) {
                    $q->orWhereRaw(Sql::jsonText('occasions') . ' LIKE ?', ['%"' . mb_strtolower($occasion) . '"%']);
                }
            })
            ->orderByRaw('CASE WHEN category_id = ? THEN 0 ELSE 1 END', [$product->category_id])
            ->orderByDesc('sold_count')
            ->limit(4)
            ->get();

        $reviews = Review::where('product_id', $product->id)
            ->where('status', 'approved')
            ->latest()
            ->limit(10)
            ->get(['id', 'name', 'rating', 'title', 'body', 'occasion', 'is_sample', 'created_at']);

        return response()->json(['product' => $product, 'related' => $related, 'reviews' => $reviews]);
    }

    /**
     * "Find Your Perfect Cake" quiz: scores every active product against the answers.
     */
    public function recommend(Request $request)
    {
        $data = $request->validate([
            'occasion' => 'nullable|string|max:40',
            'budget' => 'nullable|in:under-1000,1000-2000,2000-3500,3500-plus',
            'flavor' => 'nullable|string|max:40',
            'guests' => 'nullable|integer|min:1|max:500',
            'style' => 'nullable|string|max:40',
            'dietary' => 'nullable|array',
            'dietary.*' => 'string|in:nut-free,egg-free,less-sweet,gluten-aware',
        ]);

        $budget = match ($data['budget'] ?? null) {
            'under-1000' => [0, 1000],
            '1000-2000' => [1000, 2000],
            '2000-3500' => [2000, 3500],
            '3500-plus' => [3500, PHP_INT_MAX],
            default => null,
        };

        $scored = Product::active()->with('category:id,name,slug')->get()->map(function (Product $p) use ($data, $budget) {
            $score = 0;
            $reasons = [];
            $hay = fn ($arr) => array_map('mb_strtolower', $arr ?? []);

            if (! empty($data['occasion']) && in_array(mb_strtolower($data['occasion']), $hay($p->occasions), true)) {
                $score += 5;
                $reasons[] = 'Made for ' . mb_strtolower($data['occasion']) . ' celebrations';
            }
            if ($budget && $p->price >= $budget[0] && $p->price <= $budget[1]) {
                $score += 3;
                $reasons[] = 'Within your budget';
            } elseif ($budget && $p->price > $budget[1]) {
                $score -= 4;
            }
            if (! empty($data['flavor'])) {
                $needle = mb_strtolower($data['flavor']);
                foreach ($hay($p->flavors) as $f) {
                    if (str_contains($f, $needle)) {
                        $score += 3;
                        $reasons[] = 'Comes in ' . $data['flavor'];
                        break;
                    }
                }
            }
            if (! empty($data['style']) && in_array(mb_strtolower($data['style']), $hay($p->styles), true)) {
                $score += 3;
                $reasons[] = ucfirst($data['style']) . ' style';
            }
            if (! empty($data['guests'])) {
                foreach ($p->sizes ?? [] as $size) {
                    [$lo, $hi] = array_pad(array_map('intval', preg_split('/[^0-9]+/', (string) ($size['servings'] ?? ''), -1, PREG_SPLIT_NO_EMPTY)), 2, 0);
                    if ($hi && $data['guests'] <= $hi && $data['guests'] >= max(1, $lo - 6)) {
                        $score += 2;
                        $reasons[] = $size['label'] . ' serves your ' . $data['guests'] . ' guests';
                        break;
                    }
                }
            }
            $allergens = $hay($p->allergens);
            foreach ($data['dietary'] ?? [] as $diet) {
                if ($diet === 'nut-free' && array_intersect($allergens, ['tree nuts', 'peanuts'])) {
                    $score -= 10;
                }
                if ($diet === 'egg-free' && in_array('eggs', $allergens, true)) {
                    $score -= 2; // we can adapt some recipes; flag rather than exclude
                }
            }
            $score += $p->is_bestseller ? 1 : 0;

            return ['product' => $p, 'score' => $score, 'reasons' => array_values(array_unique($reasons))];
        })->filter(fn ($row) => $row['score'] > 0)->sortByDesc('score')->take(6)->values();

        return response()->json(['results' => $scored]);
    }

    /** Photo credits for every catalogue image (Unsplash License attribution). */
    public function credits()
    {
        $rows = Product::active()->orderBy('name')->get(['name', 'slug', 'images'])
            ->flatMap(fn (Product $p) => collect($p->images ?? [])
                ->filter(fn ($img) => ! empty($img['credit']))
                ->map(fn ($img) => ['product' => $p->name, 'slug' => $p->slug, 'credit' => $img['credit'], 'credit_url' => $img['credit_url'] ?? null]))
            ->values();

        return response()->json($rows);
    }

    public function featuredReviews()
    {
        return response()->json(
            Review::where('status', 'approved')
                ->with('product:id,name,slug')
                ->where('rating', '>=', 4)
                ->latest()
                ->limit(8)
                ->get()
        );
    }
}
