<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Models\Product;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

/**
 * Seeds categories and the sample product catalogue from database/data/catalog.json.
 * Idempotent: rows are matched by slug, so re-running never duplicates products
 * and never touches orders or customers.
 */
class CatalogSeeder extends Seeder
{
    private const IMAGE_BASE = 'https://images.unsplash.com/photo-';

    public function run(): void
    {
        $catalog = json_decode(file_get_contents(database_path('data/catalog.json')), true, flags: JSON_THROW_ON_ERROR);

        $categoryIds = [];
        foreach ($catalog['categories'] as $i => $cat) {
            $categoryIds[$cat['slug']] = Category::updateOrCreate(
                ['slug' => $cat['slug']],
                ['name' => $cat['name'], 'description' => $cat['description'], 'sort_order' => $i + 1, 'is_active' => true]
            )->id;
        }

        mt_srand(2026); // deterministic "sold" counts for a stable demo
        foreach ($catalog['products'] as $p) {
            $template = $this->template($p['sz'], (float) $p['p']);
            $slug = Str::slug($p['n']);

            $images = array_map(fn ($img) => [
                'url' => self::IMAGE_BASE . $img[0],
                'alt' => $img[2],
                'credit' => 'Photo by @' . $img[1] . ' on Unsplash',
                'credit_url' => 'https://unsplash.com/@' . $img[1],
            ], $p['img']);

            $existing = Product::where('slug', $slug)->first();

            Product::updateOrCreate(['slug' => $slug], [
                'category_id' => $categoryIds[$p['c']],
                'name' => $p['n'],
                'tagline' => $p['t'],
                'description' => $p['d'],
                'price' => $p['p'],
                'compare_at_price' => $p['cp'] ?? null,
                'sizes' => $template['sizes'],
                'flavors' => $p['f'],
                'ingredients' => $p['ing'],
                'allergens' => array_values(array_unique(array_merge(['wheat/gluten', 'eggs', 'milk'], $p['al'] ?? []))),
                'servings' => $template['sizes'][0]['servings'],
                'prep_time_hours' => $template['prep'],
                'lead_time_days' => $template['lead'],
                'availability' => $p['av'] ?? ($template['lead'] >= 4 ? 'made_to_order' : 'available'),
                'stock' => $p['stock'] ?? null,
                'occasions' => $p['oc'],
                'styles' => $p['st'],
                'customization' => $template['custom'],
                'images' => $images,
                'collection' => $p['col'] ?? null,
                'is_featured' => (bool) ($p['ft'] ?? false),
                'is_bestseller' => (bool) ($p['b'] ?? false),
                'is_signature' => (bool) ($p['sig'] ?? false) || $p['c'] === 'signature',
                'is_seasonal' => (bool) ($p['sea'] ?? false),
                'is_active' => true,
                'sold_count' => $existing?->sold_count ?? (($p['b'] ?? false) ? mt_rand(120, 260) : mt_rand(8, 110)),
            ]);
        }
    }

    /** Size ladders, lead times and customisation options per product format. */
    private function template(string $type, float $p): array
    {
        $r = fn (float $v) => (float) (round($v / 50) * 50);
        $custom = fn (array $extra = []) => array_merge([
            'message' => true, 'message_max' => 40, 'candles' => true, 'topper' => true,
            'color_theme' => true, 'notes' => true,
        ], $extra);

        return match ($type) {
            'tiered' => ['prep' => 72, 'lead' => 7, 'custom' => $custom(['tasting' => true, 'candles' => false]), 'sizes' => [
                ['label' => '3 tiers (6"/8"/10")', 'servings' => '60–75', 'price' => $p],
                ['label' => '4 tiers (6"/8"/10"/12")', 'servings' => '100–120', 'price' => $r($p * 1.55)],
            ]],
            'two-tier' => ['prep' => 48, 'lead' => 4, 'custom' => $custom(), 'sizes' => [
                ['label' => '2 tiers (6"/8")', 'servings' => '30–40', 'price' => $p],
                ['label' => '2 tiers (8"/10")', 'servings' => '45–60', 'price' => $r($p * 1.5)],
            ]],
            'bento' => ['prep' => 12, 'lead' => 1, 'custom' => $custom(['message_max' => 20, 'topper' => false]), 'sizes' => [
                ['label' => '4" Bento', 'servings' => '2–4', 'price' => $p],
                ['label' => 'Bento duo (two 4")', 'servings' => '4–8', 'price' => $r($p * 1.85)],
            ]],
            'heart' => ['prep' => 24, 'lead' => 2, 'custom' => $custom(), 'sizes' => [
                ['label' => '6" Heart', 'servings' => '8–10', 'price' => $p],
                ['label' => '8" Heart', 'servings' => '14–18', 'price' => $r($p * 1.45)],
            ]],
            'trio' => ['prep' => 24, 'lead' => 2, 'custom' => $custom(['topper' => false]), 'sizes' => [
                ['label' => 'Trio of 4" cakes', 'servings' => '9–12', 'price' => $p],
                ['label' => 'Quartet of 4" cakes', 'servings' => '12–16', 'price' => $r($p * 1.3)],
            ]],
            'bundt' => ['prep' => 24, 'lead' => 1, 'custom' => $custom(['topper' => false, 'color_theme' => false]), 'sizes' => [
                ['label' => 'Classic bundt', 'servings' => '10–12', 'price' => $p],
                ['label' => 'Mini bundts (set of 4)', 'servings' => '4', 'price' => $r($p * 0.85)],
            ]],
            'cheesecake' => ['prep' => 24, 'lead' => 2, 'custom' => $custom(['topper' => false, 'color_theme' => false]), 'sizes' => [
                ['label' => '6" Cheesecake', 'servings' => '6–8', 'price' => $p],
                ['label' => '8" Cheesecake', 'servings' => '12–14', 'price' => $r($p * 1.5)],
                ['label' => '10" Cheesecake', 'servings' => '18–20', 'price' => $r($p * 2)],
            ]],
            'cupcake' => ['prep' => 12, 'lead' => 1, 'custom' => $custom(['message' => false, 'topper' => true]), 'sizes' => [
                ['label' => 'Box of 6', 'servings' => '6', 'price' => $p],
                ['label' => 'Box of 12', 'servings' => '12', 'price' => $r($p * 1.9)],
                ['label' => 'Box of 24', 'servings' => '24', 'price' => $r($p * 3.6)],
            ]],
            default => ['prep' => 24, 'lead' => 2, 'custom' => $custom(), 'sizes' => [
                ['label' => '6" Petite', 'servings' => '8–10', 'price' => $p],
                ['label' => '8" Classic', 'servings' => '14–18', 'price' => $r($p * 1.45)],
                ['label' => '10" Grand', 'servings' => '22–28', 'price' => $r($p * 1.95)],
            ]],
        };
    }
}
