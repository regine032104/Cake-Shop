<?php

namespace App\Services;

use App\Models\CustomCakeRequest;
use App\Models\Media;
use App\Models\Order;
use App\Models\Product;
use App\Models\User;
use App\Models\Voucher;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class OrderService
{
    public function __construct(private PricingService $pricing)
    {
    }

    /**
     * Price a cart server-side. Used for both checkout previews and order placement.
     */
    public function quote(array $data): array
    {
        $lines = [];
        $leadDays = 1;

        foreach ($data['items'] as $index => $item) {
            $qty = max(1, min(20, (int) ($item['quantity'] ?? 1)));

            if (($item['type'] ?? 'product') === 'custom') {
                $price = $this->pricing->customCake($item['config'] ?? []);
                $leadDays = max($leadDays, (int) config('cake_builder.min_lead_days'));
                $lines[] = [
                    'type' => 'custom',
                    'product' => null,
                    'name' => 'Custom Dream Cake',
                    'image_url' => null,
                    'options' => ['config' => $item['config'], 'breakdown' => $price['breakdown'], 'reference_media_id' => $item['reference_media_id'] ?? null],
                    'unit_price' => $price['total'],
                    'quantity' => $qty,
                    'line_total' => round($price['total'] * $qty, 2),
                ];
                continue;
            }

            $product = Product::active()->find($item['product_id'] ?? 0);
            if (! $product || ! $product->isPurchasable()) {
                throw ValidationException::withMessages(["items.$index" => 'One of the cakes in your bag is no longer available.']);
            }
            if ($product->stock !== null && $product->stock < $qty) {
                throw ValidationException::withMessages(["items.$index" => "Only {$product->stock} left of {$product->name}."]);
            }
            $size = $item['size'] ?? ($product->sizes[0]['label'] ?? null);
            $flavor = $item['flavor'] ?? ($product->flavors[0] ?? null);
            if ($product->flavors && $flavor && ! in_array($flavor, $product->flavors, true)) {
                throw ValidationException::withMessages(["items.$index" => "Please pick an available flavour for {$product->name}."]);
            }
            $unit = $product->priceForSize($size);
            $leadDays = max($leadDays, $product->lead_time_days);

            $lines[] = [
                'type' => 'product',
                'product' => $product,
                'name' => $product->name,
                'image_url' => $product->primaryImage(),
                'options' => array_filter([
                    'size' => $size,
                    'flavor' => $flavor,
                    'message' => isset($item['message']) ? Str::limit(strip_tags($item['message']), 40, '') : null,
                ]),
                'unit_price' => $unit,
                'quantity' => $qty,
                'line_total' => round($unit * $qty, 2),
            ];
        }

        $subtotal = round(array_sum(array_column($lines, 'line_total')), 2);
        $business = ShopSettings::get('business');
        $isDelivery = ($data['fulfillment'] ?? 'delivery') === 'delivery';

        $voucher = null;
        $discount = 0.0;
        $freeDelivery = false;
        if (! empty($data['voucher_code'])) {
            $voucher = Voucher::whereRaw('UPPER(code) = ?', [Str::upper(trim($data['voucher_code']))])->first();
            $error = $voucher ? $voucher->validationError($subtotal) : 'We couldn\'t find that code.';
            if ($error) {
                throw ValidationException::withMessages(['voucher_code' => $error]);
            }
            $discount = $voucher->discountFor($subtotal);
            $freeDelivery = $voucher->type === 'free_delivery';
        }

        $deliveryFee = 0.0;
        if ($isDelivery && ! $freeDelivery && $subtotal - $discount < (float) $business['free_delivery_threshold']) {
            $deliveryFee = (float) $business['delivery_fee'];
        }

        $giftFee = 0.0;
        if (! empty($data['gift']['enabled'])) {
            $giftFee += ! empty($data['gift']['wrap']) ? (float) config('shop.gift_wrap_fee') : 0;
            $giftFee += ! empty($data['gift']['premium_card']) ? (float) config('shop.greeting_card_fee') : 0;
        }

        return [
            'lines' => $lines,
            'subtotal' => $subtotal,
            'discount' => $discount,
            'delivery_fee' => $deliveryFee,
            'gift_fee' => $giftFee,
            'total' => round(max(0, $subtotal - $discount) + $deliveryFee + $giftFee, 2),
            'voucher' => $voucher,
            'lead_days' => $leadDays,
            'earliest_date' => Carbon::today()->addDays($leadDays)->toDateString(),
        ];
    }

    public function place(array $data, ?User $user): Order
    {
        return DB::transaction(function () use ($data, $user) {
            $quote = $this->quote($data);

            if (Carbon::parse($data['scheduled_date'])->lt(Carbon::parse($quote['earliest_date']))) {
                throw ValidationException::withMessages([
                    'scheduled_date' => 'The earliest available date for this order is ' . Carbon::parse($quote['earliest_date'])->format('F j, Y') . '.',
                ]);
            }

            $method = $data['payment_method'];
            $paymentStatus = 'unpaid';
            if ($method !== 'cod' && ! empty($data['payment_reference'])) {
                // A reference number is only a claim of payment: staff verify it manually.
                $paymentStatus = 'pending_verification';
            }

            $order = Order::create([
                'order_number' => $this->orderNumber(),
                'user_id' => $user?->id,
                'status' => 'pending',
                'payment_method' => $method,
                'payment_status' => $paymentStatus,
                'payment_reference' => $data['payment_reference'] ?? null,
                'customer_name' => $data['customer']['name'],
                'customer_email' => Str::lower($data['customer']['email']),
                'customer_phone' => $data['customer']['phone'],
                'fulfillment' => $data['fulfillment'],
                'address' => $data['fulfillment'] === 'delivery' ? ($data['address'] ?? null) : null,
                'city' => $data['fulfillment'] === 'delivery' ? ($data['city'] ?? null) : null,
                'scheduled_date' => $data['scheduled_date'],
                'time_slot' => $data['time_slot'],
                'subtotal' => $quote['subtotal'],
                'discount' => $quote['discount'],
                'delivery_fee' => $quote['delivery_fee'],
                'gift_fee' => $quote['gift_fee'],
                'total' => $quote['total'],
                'voucher_code' => $quote['voucher']?->code,
                'notes' => $data['notes'] ?? null,
                'is_gift' => ! empty($data['gift']['enabled']),
                'gift' => ! empty($data['gift']['enabled']) ? array_intersect_key($data['gift'], array_flip([
                    'recipient_name', 'recipient_phone', 'sender_name', 'card_message', 'wrap', 'premium_card', 'hide_price',
                ])) : null,
            ]);

            foreach ($quote['lines'] as $line) {
                $customRequestId = null;
                if ($line['type'] === 'custom') {
                    $mediaId = $line['options']['reference_media_id'] ?? null;
                    if ($mediaId && ! Media::whereKey($mediaId)->exists()) {
                        $mediaId = null;
                    }
                    $custom = CustomCakeRequest::create([
                        'reference_code' => 'CR-' . Str::upper(Str::random(6)),
                        'user_id' => $user?->id,
                        'name' => $order->customer_name,
                        'email' => $order->customer_email,
                        'phone' => $order->customer_phone,
                        'config' => $line['options']['config'],
                        'estimated_price' => $line['unit_price'],
                        'reference_media_id' => $mediaId,
                        'event_date' => $order->scheduled_date,
                        'status' => 'ordered',
                    ]);
                    $customRequestId = $custom->id;
                    $line['options']['reference_media_id'] = $mediaId;
                }

                $order->items()->create([
                    'product_id' => $line['product']?->id,
                    'custom_cake_request_id' => $customRequestId,
                    'type' => $line['type'],
                    'name' => $line['name'],
                    'image_url' => $line['image_url'],
                    'options' => $line['options'],
                    'unit_price' => $line['unit_price'],
                    'quantity' => $line['quantity'],
                    'line_total' => $line['line_total'],
                ]);

                if ($line['product']) {
                    $product = Product::lockForUpdate()->find($line['product']->id);
                    if ($product->stock !== null) {
                        if ($product->stock < $line['quantity']) {
                            throw ValidationException::withMessages(['items' => "Sorry, {$product->name} just sold out."]);
                        }
                        $product->stock -= $line['quantity'];
                    }
                    $product->sold_count += $line['quantity'];
                    $product->save();
                }
            }

            $quote['voucher']?->increment('used_count');
            $order->recordStatus('pending', 'Order received');

            return $order->load('items', 'history');
        });
    }

    private function orderNumber(): string
    {
        do {
            $number = 'WR-' . now()->format('ymd') . '-' . Str::upper(Str::random(4));
        } while (Order::where('order_number', $number)->exists());

        return $number;
    }
}
