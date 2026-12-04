<?php

namespace App\Services;

use App\Models\Setting;

/**
 * Business settings and editable website content with safe defaults.
 * Values saved by admins (settings table) override these defaults key by key.
 */
class ShopSettings
{
    public static function defaults(): array
    {
        return [
            'business' => [
                'store_name' => 'Whisk & Reverie',
                'tagline' => 'Sweet moments, beautifully crafted.',
                'email' => 'hello@whiskandreverie.example',
                'phone' => '+63 900 000 0000',
                'address' => 'Studio address to be announced · Metro Manila, Philippines',
                'hours' => 'Tue–Sun · 9:00 AM – 7:00 PM',
                'delivery_fee' => config('shop.delivery_fee'),
                'free_delivery_threshold' => config('shop.free_delivery_threshold'),
                'delivery_areas' => 'Metro Manila and select Rizal & Cavite cities',
                'instagram' => 'https://instagram.com/',
                'facebook' => 'https://facebook.com/',
                'tiktok' => 'https://tiktok.com/',
            ],
            'payments' => [
                'cod' => ['enabled' => true, 'label' => 'Cash on Delivery / Pickup', 'instructions' => 'Pay in cash when your cake arrives or at pickup.'],
                'gcash' => ['enabled' => true, 'label' => 'GCash', 'account_name' => '', 'account_number' => '', 'instructions' => 'Send payment to our GCash account, then enter the reference number. We verify every payment manually before baking.'],
                'maya' => ['enabled' => true, 'label' => 'Maya', 'account_name' => '', 'account_number' => '', 'instructions' => 'Send payment via Maya, then enter the reference number for manual verification.'],
                'bank_transfer' => ['enabled' => true, 'label' => 'Bank Transfer', 'bank' => '', 'account_name' => '', 'account_number' => '', 'instructions' => 'Transfer to our bank account and enter the transaction reference for manual verification.'],
            ],
            'content' => [
                'announcement' => 'Holiday pre-orders are open · Free delivery on orders over ₱3,000 within Metro Manila',
                'hero_title' => 'Cakes that remember the moment.',
                'hero_subtitle' => 'Hand-finished celebration cakes, baked to order in small batches for the days you want to keep.',
                'about_title' => 'A small studio with a very particular whisk.',
                'about_body' => 'Whisk & Reverie began as a kitchen-table habit of baking for the people we love. Today we are a small artisan studio that still works the same way: real butter, seasonal fruit, Philippine flavours we grew up with, and every cake finished by hand.',
            ],
        ];
    }

    public static function get(string $group): array
    {
        $defaults = static::defaults()[$group] ?? [];
        $saved = Setting::get($group, []);

        return array_replace_recursive($defaults, is_array($saved) ? $saved : []);
    }

    public static function publicPayload(): array
    {
        $payments = [];
        foreach (static::get('payments') as $key => $method) {
            if (! empty($method['enabled'])) {
                $payments[] = ['id' => $key] + $method;
            }
        }

        return [
            'business' => static::get('business'),
            'content' => static::get('content'),
            'payments' => $payments,
            'time_slots' => config('shop.time_slots'),
            'gift_wrap_fee' => config('shop.gift_wrap_fee'),
            'greeting_card_fee' => config('shop.greeting_card_fee'),
        ];
    }
}
