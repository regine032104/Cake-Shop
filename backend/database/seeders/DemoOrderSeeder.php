<?php

namespace Database\Seeders;

use App\Models\Order;
use App\Models\Product;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Carbon;
use Illuminate\Support\Str;

/**
 * Optional demonstration orders so the studio dashboard has something to show.
 * Every demo customer uses an @example.com address and every demo order carries
 * "[Demo data]" in its admin notes, so they are easy to spot and remove:
 *   Order::where('admin_notes', 'like', '[Demo data]%')->delete();
 * Controlled by SEED_DEMO_ORDERS (default: true).
 */
class DemoOrderSeeder extends Seeder
{
    public function run(): void
    {
        if (! filter_var(env('SEED_DEMO_ORDERS', true), FILTER_VALIDATE_BOOL)) {
            return;
        }
        if (Order::where('admin_notes', 'like', '[Demo data]%')->exists()) {
            return;
        }

        mt_srand(4242);
        $customers = collect([
            ['Sofia', 'Reyes'], ['Miguel', 'Santos'], ['Isabel', 'Cruz'], ['Rafael', 'Garcia'],
            ['Camille', 'Tan'], ['Luis', 'Mendoza'], ['Patricia', 'Lim'], ['Gabriel', 'Ramos'],
        ])->map(fn ($n) => User::firstOrCreate(
            ['email' => Str::lower($n[0] . '.' . $n[1]) . '@example.com'],
            ['first_name' => $n[0], 'last_name' => $n[1], 'password' => Str::random(32), 'city' => 'Quezon City']
        ));

        $products = Product::all();
        $methods = ['cod', 'gcash', 'gcash', 'maya', 'bank_transfer'];
        $cities = ['Makati', 'Taguig', 'Quezon City', 'Pasig', 'Mandaluyong', 'Manila'];
        $slots = config('shop.time_slots');

        for ($i = 0; $i < 32; $i++) {
            $customer = $customers->random();
            $created = Carbon::now()->subDays(mt_rand(0, 34))->setTime(mt_rand(8, 20), mt_rand(0, 59));
            $scheduled = $created->copy()->addDays(mt_rand(2, 9));
            $isFuture = $scheduled->isFuture();
            $status = $isFuture
                ? collect(['pending', 'confirmed', 'preparing', 'confirmed'])->random()
                : collect(['completed', 'completed', 'completed', 'cancelled'])->random();
            $method = $methods[array_rand($methods)];
            $paid = in_array($status, ['completed', 'preparing'], true) || ($status === 'confirmed' && $method !== 'cod');

            $lines = collect(range(1, mt_rand(1, 3)))->map(function () use ($products) {
                $p = $products->random();
                $size = $p->sizes[0];
                $qty = str_starts_with($size['label'], 'Box') ? mt_rand(1, 2) : 1;

                return ['product' => $p, 'size' => $size, 'qty' => $qty, 'total' => $size['price'] * $qty];
            });
            $subtotal = $lines->sum('total');
            $fulfillment = mt_rand(0, 3) ? 'delivery' : 'pickup';
            $fee = $fulfillment === 'delivery' && $subtotal < 3000 ? 150 : 0;

            $order = Order::create([
                'order_number' => 'WR-' . $created->format('ymd') . '-' . Str::upper(Str::random(4)),
                'user_id' => $customer->id,
                'status' => $status,
                'payment_method' => $method,
                'payment_status' => $status === 'cancelled' ? 'unpaid' : ($paid ? 'paid' : ($method === 'cod' ? 'unpaid' : 'pending_verification')),
                'payment_reference' => $method !== 'cod' ? 'DEMO' . mt_rand(100000, 999999) : null,
                'customer_name' => $customer->name,
                'customer_email' => $customer->email,
                'customer_phone' => '+63 917 000 ' . str_pad((string) mt_rand(0, 9999), 4, '0', STR_PAD_LEFT),
                'fulfillment' => $fulfillment,
                'address' => $fulfillment === 'delivery' ? 'Sample address, Barangay ' . mt_rand(1, 99) : null,
                'city' => $fulfillment === 'delivery' ? $cities[array_rand($cities)] : null,
                'scheduled_date' => $scheduled->toDateString(),
                'time_slot' => $slots[array_rand($slots)],
                'subtotal' => $subtotal,
                'discount' => 0,
                'delivery_fee' => $fee,
                'gift_fee' => 0,
                'total' => $subtotal + $fee,
                'admin_notes' => '[Demo data] Generated sample order.',
            ]);
            $order->forceFill(['created_at' => $created, 'updated_at' => $created])->save();

            foreach ($lines as $line) {
                $order->items()->create([
                    'product_id' => $line['product']->id,
                    'type' => 'product',
                    'name' => $line['product']->name,
                    'image_url' => $line['product']->primaryImage(),
                    'options' => ['size' => $line['size']['label'], 'flavor' => $line['product']->flavors[0] ?? null],
                    'unit_price' => $line['size']['price'],
                    'quantity' => $line['qty'],
                    'line_total' => $line['total'],
                ]);
            }
            $order->history()->create(['status' => 'pending', 'note' => 'Order received', 'created_at' => $created]);
            if ($status !== 'pending') {
                $order->history()->create(['status' => $status, 'created_at' => $created->copy()->addHours(5)]);
            }
        }
    }
}
