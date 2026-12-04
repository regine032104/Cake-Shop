<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('categories', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('slug')->unique();
            $table->text('description')->nullable();
            $table->string('image_url')->nullable();
            $table->unsignedInteger('sort_order')->default(0);
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        Schema::create('products', function (Blueprint $table) {
            $table->id();
            $table->foreignId('category_id')->nullable()->constrained()->nullOnDelete();
            $table->string('name');
            $table->string('slug')->unique();
            $table->string('tagline')->nullable();
            $table->text('description');
            $table->decimal('price', 10, 2);
            $table->decimal('compare_at_price', 10, 2)->nullable();
            $table->json('sizes')->nullable();
            $table->json('flavors')->nullable();
            $table->text('ingredients')->nullable();
            $table->json('allergens')->nullable();
            $table->string('servings')->nullable();
            $table->unsignedInteger('prep_time_hours')->default(24);
            $table->unsignedInteger('lead_time_days')->default(2);
            $table->string('availability', 20)->default('available');
            $table->integer('stock')->nullable();
            $table->json('occasions')->nullable();
            $table->json('styles')->nullable();
            $table->json('customization')->nullable();
            $table->json('images')->nullable();
            $table->string('collection')->nullable()->index();
            $table->boolean('is_featured')->default(false);
            $table->boolean('is_bestseller')->default(false);
            $table->boolean('is_signature')->default(false);
            $table->boolean('is_seasonal')->default(false);
            $table->boolean('is_active')->default(true)->index();
            $table->decimal('rating', 2, 1)->default(0);
            $table->unsignedInteger('reviews_count')->default(0);
            $table->unsignedInteger('sold_count')->default(0);
            $table->timestamps();
        });

        Schema::create('media', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignId('user_id')->nullable()->constrained()->nullOnDelete();
            $table->string('purpose', 30)->default('reference');
            $table->string('original_name')->nullable();
            $table->string('mime', 50);
            $table->unsignedInteger('size');
            $table->longText('data'); // base64 payload: persistent on serverless hosts
            $table->timestamps();
        });

        Schema::create('vouchers', function (Blueprint $table) {
            $table->id();
            $table->string('code')->unique();
            $table->string('description')->nullable();
            $table->string('type', 20)->default('percent'); // percent | fixed | free_delivery
            $table->decimal('value', 10, 2)->default(0);
            $table->decimal('min_spend', 10, 2)->default(0);
            $table->unsignedInteger('max_uses')->nullable();
            $table->unsignedInteger('used_count')->default(0);
            $table->timestamp('starts_at')->nullable();
            $table->timestamp('ends_at')->nullable();
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        Schema::create('custom_cake_requests', function (Blueprint $table) {
            $table->id();
            $table->string('reference_code')->unique();
            $table->foreignId('user_id')->nullable()->constrained()->nullOnDelete();
            $table->string('name');
            $table->string('email');
            $table->string('phone')->nullable();
            $table->json('config');
            $table->decimal('estimated_price', 10, 2);
            $table->decimal('quoted_price', 10, 2)->nullable();
            $table->uuid('reference_media_id')->nullable();
            $table->date('event_date')->nullable();
            $table->string('status', 20)->default('new')->index();
            $table->text('admin_notes')->nullable();
            $table->timestamps();
        });

        Schema::create('orders', function (Blueprint $table) {
            $table->id();
            $table->string('order_number')->unique();
            $table->foreignId('user_id')->nullable()->constrained()->nullOnDelete();
            $table->string('status', 30)->default('pending')->index();
            $table->string('payment_method', 30);
            $table->string('payment_status', 30)->default('unpaid')->index();
            $table->string('payment_reference')->nullable();
            $table->string('customer_name');
            $table->string('customer_email')->index();
            $table->string('customer_phone');
            $table->string('fulfillment', 20)->default('delivery');
            $table->text('address')->nullable();
            $table->string('city')->nullable();
            $table->date('scheduled_date')->index();
            $table->string('time_slot');
            $table->decimal('subtotal', 10, 2);
            $table->decimal('discount', 10, 2)->default(0);
            $table->decimal('delivery_fee', 10, 2)->default(0);
            $table->decimal('gift_fee', 10, 2)->default(0);
            $table->decimal('total', 10, 2);
            $table->string('voucher_code')->nullable();
            $table->text('notes')->nullable();
            $table->boolean('is_gift')->default(false);
            $table->json('gift')->nullable();
            $table->text('admin_notes')->nullable();
            $table->timestamps();
        });

        Schema::create('order_items', function (Blueprint $table) {
            $table->id();
            $table->foreignId('order_id')->constrained()->cascadeOnDelete();
            $table->foreignId('product_id')->nullable()->constrained()->nullOnDelete();
            $table->foreignId('custom_cake_request_id')->nullable()->constrained()->nullOnDelete();
            $table->string('type', 20)->default('product');
            $table->string('name');
            $table->string('image_url')->nullable();
            $table->json('options')->nullable();
            $table->decimal('unit_price', 10, 2);
            $table->unsignedInteger('quantity');
            $table->decimal('line_total', 10, 2);
            $table->timestamps();
        });

        Schema::create('order_status_histories', function (Blueprint $table) {
            $table->id();
            $table->foreignId('order_id')->constrained()->cascadeOnDelete();
            $table->string('status', 30);
            $table->string('note')->nullable();
            $table->timestamps();
        });

        Schema::create('reviews', function (Blueprint $table) {
            $table->id();
            $table->foreignId('product_id')->nullable()->constrained()->cascadeOnDelete();
            $table->foreignId('user_id')->nullable()->constrained()->nullOnDelete();
            $table->string('name');
            $table->unsignedTinyInteger('rating');
            $table->string('title')->nullable();
            $table->text('body');
            $table->string('occasion')->nullable();
            $table->string('status', 20)->default('pending')->index();
            $table->boolean('is_sample')->default(false);
            $table->timestamps();
        });

        Schema::create('wishlist_items', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->foreignId('product_id')->constrained()->cascadeOnDelete();
            $table->timestamps();
            $table->unique(['user_id', 'product_id']);
        });

        Schema::create('moodboard_items', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->string('type', 20); // product | palette | style | image | note
            $table->string('title')->nullable();
            $table->json('data')->nullable();
            $table->uuid('media_id')->nullable();
            $table->timestamps();
        });

        Schema::create('celebrations', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->string('title');
            $table->string('occasion', 30);
            $table->date('date');
            $table->string('recipient')->nullable();
            $table->unsignedInteger('guests')->nullable();
            $table->boolean('repeats_yearly')->default(true);
            $table->text('notes')->nullable();
            $table->timestamps();
        });

        Schema::create('inventory_items', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('category', 30)->default('ingredient');
            $table->string('unit', 20);
            $table->decimal('quantity', 10, 2)->default(0);
            $table->decimal('reorder_level', 10, 2)->default(0);
            $table->decimal('cost_per_unit', 10, 2)->nullable();
            $table->string('supplier')->nullable();
            $table->timestamps();
        });

        Schema::create('settings', function (Blueprint $table) {
            $table->string('key')->primary();
            $table->json('value')->nullable();
            $table->timestamps();
        });

        Schema::create('contact_messages', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('email');
            $table->string('subject')->nullable();
            $table->text('message');
            $table->string('status', 20)->default('new');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        foreach ([
            'contact_messages', 'settings', 'inventory_items', 'celebrations', 'moodboard_items',
            'wishlist_items', 'reviews', 'order_status_histories', 'order_items', 'orders',
            'custom_cake_requests', 'vouchers', 'media', 'products', 'categories',
        ] as $table) {
            Schema::dropIfExists($table);
        }
    }
};
