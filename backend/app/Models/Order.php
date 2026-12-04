<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Order extends Model
{
    public const STATUSES = ['pending', 'confirmed', 'preparing', 'ready', 'out_for_delivery', 'completed', 'cancelled'];
    public const PAYMENT_STATUSES = ['unpaid', 'pending_verification', 'paid', 'refunded'];
    public const PAYMENT_METHODS = ['cod', 'gcash', 'maya', 'bank_transfer'];

    protected $fillable = [
        'order_number', 'user_id', 'status', 'payment_method', 'payment_status', 'payment_reference',
        'customer_name', 'customer_email', 'customer_phone', 'fulfillment', 'address', 'city',
        'scheduled_date', 'time_slot', 'subtotal', 'discount', 'delivery_fee', 'gift_fee', 'total',
        'voucher_code', 'notes', 'is_gift', 'gift', 'admin_notes',
    ];

    protected function casts(): array
    {
        return [
            'scheduled_date' => 'date:Y-m-d',
            'subtotal' => 'float',
            'discount' => 'float',
            'delivery_fee' => 'float',
            'gift_fee' => 'float',
            'total' => 'float',
            'is_gift' => 'boolean',
            'gift' => 'array',
        ];
    }

    public function items(): HasMany
    {
        return $this->hasMany(OrderItem::class);
    }

    public function history(): HasMany
    {
        return $this->hasMany(OrderStatusHistory::class)->orderBy('created_at');
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function recordStatus(string $status, ?string $note = null): void
    {
        $this->history()->create(['status' => $status, 'note' => $note]);
    }
}
