<?php

/* Shop-wide defaults. Admins can override most of these from Business Settings. */
return [
    'currency' => 'PHP',
    'delivery_fee' => (float) env('SHOP_DELIVERY_FEE', 150),
    'free_delivery_threshold' => (float) env('SHOP_FREE_DELIVERY_THRESHOLD', 3000),
    'gift_wrap_fee' => 150,
    'greeting_card_fee' => 80,
    'time_slots' => ['9:00 AM – 12:00 NN', '12:00 NN – 3:00 PM', '3:00 PM – 6:00 PM', '6:00 PM – 8:00 PM'],
    'max_upload_kb' => 3072,
    'allowed_upload_mimes' => ['image/jpeg', 'image/png', 'image/webp'],
];
