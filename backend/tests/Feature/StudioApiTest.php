<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\Product;
use App\Models\User;
use Database\Seeders\CatalogSeeder;
use Database\Seeders\StoreSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

/** Public catalogue extras and the admin endpoints the studio screens rely on. */
class StudioApiTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed([CatalogSeeder::class, StoreSeeder::class]);
    }

    private function admin(): User
    {
        $admin = User::factory()->create();
        $admin->forceFill(['role' => 'admin'])->save();

        return $admin;
    }

    public function test_every_category_has_a_cover_image(): void
    {
        $categories = $this->getJson('/api/categories')->assertOk()->json();

        $this->assertNotEmpty($categories);
        foreach ($categories as $category) {
            $this->assertNotEmpty($category['cover'], "Category {$category['slug']} has no cover");
        }
    }

    public function test_photo_credits_list_every_product_image(): void
    {
        $credits = $this->getJson('/api/credits')->assertOk()->json();

        $this->assertNotEmpty($credits);
        $this->assertSame(['product', 'slug', 'credit', 'credit_url'], array_keys($credits[0]));
        $this->assertStringStartsWith('https://unsplash.com/@', $credits[0]['credit_url']);
    }

    public function test_admin_can_create_update_and_delete_a_product(): void
    {
        $admin = $this->admin();
        $category = Category::first();

        $id = $this->actingAs($admin, 'sanctum')->postJson('/api/admin/products', [
            'name' => 'Studio Test Torte',
            'category_id' => $category->id,
            'description' => 'A test cake created from the studio.',
            'price' => 1800,
            'sizes' => [['label' => '6"', 'servings' => '8–10', 'price' => 1800]],
            'flavors' => ['Vanilla'],
            'availability' => 'made_to_order',
            'customization' => ['message' => true, 'message_max' => 30],
            'images' => [['url' => 'https://images.unsplash.com/photo-1', 'alt' => 'Test', 'credit' => 'Test credit']],
            'is_active' => true,
        ])->assertCreated()->assertJsonPath('slug', 'studio-test-torte')->json('id');

        $this->actingAs($admin, 'sanctum')->putJson("/api/admin/products/{$id}", [
            'name' => 'Studio Test Torte',
            'description' => 'Updated.',
            'price' => 1950,
            'availability' => 'sold_out',
        ])->assertOk()->assertJsonPath('availability', 'sold_out');

        $this->actingAs($admin, 'sanctum')->deleteJson("/api/admin/products/{$id}")->assertOk();
        $this->assertNull(Product::find($id));
    }

    public function test_product_images_must_be_uploads_or_https(): void
    {
        $this->actingAs($this->admin(), 'sanctum')->postJson('/api/admin/products', [
            'name' => 'Insecure Image Cake',
            'description' => 'Should be rejected.',
            'price' => 1000,
            'availability' => 'available',
            'images' => [['url' => 'http://example.com/cake.jpg']],
        ])->assertStatus(422);
    }

    public function test_settings_update_validates_and_keeps_only_known_payment_methods(): void
    {
        $admin = $this->admin();

        $this->actingAs($admin, 'sanctum')->putJson('/api/admin/settings/content', ['hero_title' => ''])
            ->assertStatus(422);

        $payments = $this->actingAs($admin, 'sanctum')->putJson('/api/admin/settings/payments', [
            'gcash' => ['enabled' => true, 'label' => 'GCash', 'account_name' => 'Test Account'],
            'crypto' => ['enabled' => true],
        ])->assertOk()->json();

        $this->assertArrayNotHasKey('crypto', $payments);
    }

    public function test_reports_return_a_summary_and_series(): void
    {
        $this->actingAs($this->admin(), 'sanctum')
            ->getJson('/api/admin/reports?group=month')
            ->assertOk()
            ->assertJsonStructure(['range' => ['from', 'to', 'group'], 'summary' => ['revenue', 'orders', 'average_order'], 'series', 'top_products']);
    }
}
