<?php

namespace Tests\Feature;

use App\Models\Order;
use App\Models\Product;
use App\Models\User;
use Database\Seeders\CatalogSeeder;
use Database\Seeders\StoreSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Tests\TestCase;

class ShopApiTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed([CatalogSeeder::class, StoreSeeder::class]);
    }

    private function orderPayload(array $overrides = []): array
    {
        $product = Product::where('slug', 'midnight-sparkler-cake')->first();

        return array_replace_recursive([
            'items' => [['type' => 'product', 'product_id' => $product->id, 'size' => '6" Petite', 'quantity' => 2, 'unit_price' => 1]],
            'fulfillment' => 'delivery',
            'address' => '1 Sample Street',
            'city' => 'Makati',
            'scheduled_date' => now()->addDays(5)->toDateString(),
            'time_slot' => config('shop.time_slots')[0],
            'payment_method' => 'cod',
            'customer' => ['name' => 'Test Buyer', 'email' => 'buyer@example.com', 'phone' => '09170000000'],
        ], $overrides);
    }

    public function test_catalogue_lists_seeded_products_with_filters(): void
    {
        $this->getJson('/api/products?per_page=60')->assertOk()->assertJsonPath('total', 61);
        $this->getJson('/api/products?category=cupcakes')->assertOk()->assertJsonPath('total', 4);
        $this->getJson('/api/products?q=cheesecake')->assertOk()->assertJsonPath('data.0.category.slug', 'cheesecake');
        $this->getJson('/api/products/cherry-lambeth-cake')->assertOk()->assertJsonCount(4, 'related');
    }

    public function test_server_ignores_client_prices_and_applies_delivery_fee(): void
    {
        $response = $this->postJson('/api/orders', $this->orderPayload())->assertCreated();

        // 2 × ₱1,950 = ₱3,900 → above free-delivery threshold
        $response->assertJsonPath('order.subtotal', 3900)
            ->assertJsonPath('order.delivery_fee', 0)
            ->assertJsonPath('order.total', 3900)
            ->assertJsonPath('order.payment_status', 'unpaid');

        $this->assertSame(1, Order::count());
    }

    public function test_voucher_and_lead_time_validation(): void
    {
        $this->postJson('/api/orders', $this->orderPayload(['voucher_code' => 'NOPE']))
            ->assertUnprocessable()->assertJsonValidationErrors('voucher_code');

        $wedding = Product::where('slug', 'calla-lily-tiers')->first();
        $this->postJson('/api/orders', $this->orderPayload([
            'items' => [['type' => 'product', 'product_id' => $wedding->id, 'quantity' => 1]],
            'scheduled_date' => now()->addDays(2)->toDateString(),
        ]))->assertUnprocessable()->assertJsonValidationErrors('scheduled_date');
    }

    public function test_online_payment_reference_is_only_pending_verification(): void
    {
        $this->postJson('/api/orders', $this->orderPayload(['payment_method' => 'gcash', 'payment_reference' => 'REF123']))
            ->assertCreated()
            ->assertJsonPath('order.payment_status', 'pending_verification');
    }

    public function test_custom_cake_price_is_computed_server_side(): void
    {
        $config = ['shape' => 'round', 'size' => '6in', 'layers' => 1, 'flavor' => 'vanilla-bean', 'filling' => 'buttercream',
            'frosting' => 'whipped', 'decoration' => 'minimal', 'toppings' => ['candles']];

        $this->postJson('/api/custom-cakes/price', ['config' => $config])->assertOk()->assertJsonPath('total', 1360);
        $this->postJson('/api/custom-cakes/price', ['config' => ['size' => 'huge'] + $config])->assertUnprocessable();
    }

    public function test_tracking_requires_matching_email(): void
    {
        $number = $this->postJson('/api/orders', $this->orderPayload())->json('order.order_number');

        $this->postJson('/api/orders/track', ['order_number' => $number, 'email' => 'buyer@example.com'])->assertOk();
        $this->postJson('/api/orders/track', ['order_number' => $number, 'email' => 'someone@example.com'])->assertNotFound();
    }

    public function test_admin_routes_are_protected_by_role(): void
    {
        $this->getJson('/api/admin/dashboard')->assertUnauthorized();

        $customer = User::factory()->create();
        $this->actingAs($customer, 'sanctum')->getJson('/api/admin/dashboard')->assertForbidden();

        $admin = User::factory()->create();
        $admin->forceFill(['role' => 'admin'])->save();
        $this->actingAs($admin, 'sanctum')->getJson('/api/admin/dashboard')->assertOk()->assertJsonStructure(['totals' => ['sales', 'orders']]);
    }

    public function test_customers_cannot_promote_themselves(): void
    {
        $this->postJson('/api/register', [
            'first_name' => 'Ada', 'last_name' => 'L', 'email' => 'ada@example.com',
            'password' => 'cakes12345', 'password_confirmation' => 'cakes12345', 'role' => 'admin',
        ])->assertCreated()->assertJsonPath('user.role', 'customer');
    }

    public function test_uploads_reject_non_images(): void
    {
        $this->postJson('/api/uploads', ['file' => UploadedFile::fake()->create('evil.php', 10, 'application/x-php')])
            ->assertUnprocessable();

        $this->postJson('/api/uploads', ['file' => UploadedFile::fake()->image('ref.jpg', 400, 400)])
            ->assertCreated()->assertJsonStructure(['id', 'url']);
    }
}
