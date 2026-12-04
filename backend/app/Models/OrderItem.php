<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class OrderItem extends Model
{
    protected $fillable = [
        'order_id', 'product_id', 'custom_cake_request_id', 'type', 'name', 'image_url',
        'options', 'unit_price', 'quantity', 'line_total',
    ];

    protected function casts(): array
    {
        return [
            'options' => 'array',
            'unit_price' => 'float',
            'line_total' => 'float',
            'quantity' => 'integer',
        ];
    }

    public function product(): BelongsTo
    {
        return $this->belongsTo(Product::class);
    }

    public function customRequest(): BelongsTo
    {
        return $this->belongsTo(CustomCakeRequest::class, 'custom_cake_request_id');
    }
}
