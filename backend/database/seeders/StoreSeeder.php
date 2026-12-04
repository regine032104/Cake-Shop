<?php

namespace Database\Seeders;

use App\Models\InventoryItem;
use App\Models\Product;
use App\Models\Review;
use App\Models\Voucher;
use Illuminate\Database\Seeder;

/** Vouchers, inventory and clearly-labelled SAMPLE reviews. Safe to re-run. */
class StoreSeeder extends Seeder
{
    public function run(): void
    {
        $vouchers = [
            ['code' => 'WELCOME10', 'description' => '10% off your first celebration', 'type' => 'percent', 'value' => 10, 'min_spend' => 1000],
            ['code' => 'SWEET200', 'description' => '₱200 off orders ₱2,500 and up', 'type' => 'fixed', 'value' => 200, 'min_spend' => 2500],
            ['code' => 'FREEDELIVERY', 'description' => 'Free delivery within Metro Manila', 'type' => 'free_delivery', 'value' => 0, 'min_spend' => 1500],
        ];
        foreach ($vouchers as $v) {
            Voucher::firstOrCreate(['code' => $v['code']], $v + ['is_active' => true]);
        }

        $inventory = [
            ['Unsalted butter', 'ingredient', 'kg', 42, 15, 520, 'Dairy supplier (sample)'],
            ['Cake flour', 'ingredient', 'kg', 60, 20, 95, 'Mill supplier (sample)'],
            ['Cane sugar', 'ingredient', 'kg', 55, 20, 78, null],
            ['Fresh eggs', 'ingredient', 'tray', 18, 10, 270, null],
            ['Dark chocolate 64%', 'ingredient', 'kg', 9, 8, 980, null],
            ['Cream cheese', 'ingredient', 'kg', 6, 8, 610, null],
            ['Ube halaya', 'ingredient', 'kg', 7, 4, 420, null],
            ['Uji matcha powder', 'ingredient', 'kg', 1.5, 1, 4200, null],
            ['Fresh strawberries', 'ingredient', 'kg', 4, 5, 450, 'Benguet farm (sample)'],
            ['Cake boxes 6"', 'packaging', 'pcs', 140, 60, 28, null],
            ['Cake boxes 8"', 'packaging', 'pcs', 95, 60, 35, null],
            ['Bento clamshells', 'packaging', 'pcs', 220, 80, 12, null],
            ['Satin ribbon (dusty rose)', 'packaging', 'roll', 6, 4, 150, null],
            ['Edible gold leaf', 'decoration', 'booklet', 3, 4, 850, null],
            ['Sugar pearls', 'decoration', 'jar', 12, 5, 160, null],
            ['Taper candles', 'decoration', 'box', 30, 10, 45, null],
        ];
        foreach ($inventory as [$name, $cat, $unit, $qty, $reorder, $cost, $supplier]) {
            InventoryItem::firstOrCreate(['name' => $name], [
                'category' => $cat, 'unit' => $unit, 'quantity' => $qty, 'reorder_level' => $reorder,
                'cost_per_unit' => $cost, 'supplier' => $supplier,
            ]);
        }

        // SAMPLE reviews — flagged is_sample and labelled "Sample review" on the site
        // until genuine customer reviews replace them.
        if (Review::where('is_sample', true)->exists()) {
            return;
        }
        $samples = [
            ['cherry-lambeth-cake', 'Andrea M.', 5, 'Exactly like my mood board', 'I sent a reference photo and they matched the colour of the frills perfectly. The cherries on top made everyone at the party gasp.', 'Birthday'],
            ['cherry-lambeth-cake', 'Paolo R.', 5, 'Light, not too sweet', 'Buttercream was silky and not cloying. Even my titos asked for seconds.', 'Birthday'],
            ['midnight-ganache-pearl', 'Kim S.', 5, 'The chocolate cake of my dreams', 'Glossy, rich and the mousse layers are so smooth. Delivery came right on time.', 'Graduation'],
            ['midnight-ganache-pearl', 'Joanna D.', 4, 'Rich and beautiful', 'Very rich — a small slice is enough. Gorgeous drip, would order again.', 'Corporate'],
            ['ivory-garden-wedding-cake', 'Marco & Ella', 5, 'Our guests are still talking about it', 'From the tasting box to the setup at the venue, everything felt personal. Each tier was a different flavour and all of them were gone by the end of the night.', 'Wedding'],
            ['candlelight-berry-chantilly', 'Bea L.', 5, 'For people who hate heavy cakes', 'So light! The berries were fresh and the chiffon was like a cloud.', 'Birthday'],
            ['forever-love-note-bento', 'Nico T.', 5, 'Perfect anniversary surprise', 'Small, cute and the lettering was very neat. My partner cried a little.', 'Anniversary'],
            ['burnt-basque-cheesecake', 'Trish A.', 5, 'Creamy centre heaven', 'Caramelised top, creamy middle. Ordered the ube version and it was amazing.', 'Just because'],
            ['champagne-rose-signature', 'Carla V.', 5, 'So many rosettes', 'Photographs beautifully and tastes even better. Worth every peso.', 'Baby shower'],
            ['butter-blossom-korean-cake', 'Hannah Y.', 4, 'Minimal and pretty', 'Exactly the Korean-café look I wanted. I wish the box had a window, but the cake itself was perfect.', 'Birthday'],
            ['the-reverie', 'Liza & Ben', 5, 'A true showpiece', 'The gold brushstrokes are even prettier in person. The team was patient with all our questions.', 'Wedding'],
            ['vintage-sweetheart-cake', 'Gelo P.', 5, 'Valentine win', 'Bold red, cute frills, and the red velvet was moist. Easy online ordering too.', "Valentine's"],
            ['pastel-party-cupcakes', 'Mae C.', 5, 'Office favourite', 'Ordered two boxes for a team celebration — colours matched our brand exactly.', 'Corporate'],
            ['strawberry-shortcake-cloud', 'Rina K.', 4, 'Fresh and fluffy', 'Tastes like the Japanese bakeries I miss. Best eaten the same day!', 'Just because'],
            ['teddys-first-birthday', 'Joy & Miguel', 5, 'Sweetest first birthday', 'The teddy was adorable and the ube flavour was a hit with the lolas.', 'Kids party'],
        ];
        foreach ($samples as $i => [$slug, $name, $rating, $title, $body, $occasion]) {
            $product = Product::where('slug', $slug)->first();
            if (! $product) {
                continue;
            }
            Review::create([
                'product_id' => $product->id, 'name' => $name, 'rating' => $rating, 'title' => $title,
                'body' => $body, 'occasion' => $occasion, 'status' => 'approved', 'is_sample' => true,
                'created_at' => now()->subDays(3 + $i * 4),
            ]);
        }
        Product::whereHas('reviews')->get()->each->recalculateRating();
    }
}
