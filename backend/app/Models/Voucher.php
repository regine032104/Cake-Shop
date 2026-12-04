<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Voucher extends Model
{
    protected $fillable = [
        'code', 'description', 'type', 'value', 'min_spend', 'max_uses', 'used_count',
        'starts_at', 'ends_at', 'is_active',
    ];

    protected function casts(): array
    {
        return [
            'value' => 'float',
            'min_spend' => 'float',
            'max_uses' => 'integer',
            'used_count' => 'integer',
            'starts_at' => 'datetime',
            'ends_at' => 'datetime',
            'is_active' => 'boolean',
        ];
    }

    /** Returns an error message, or null when the voucher can be applied. */
    public function validationError(float $subtotal): ?string
    {
        if (! $this->is_active) {
            return 'This code is no longer active.';
        }
        if ($this->starts_at && $this->starts_at->isFuture()) {
            return 'This code is not active yet.';
        }
        if ($this->ends_at && $this->ends_at->isPast()) {
            return 'This code has expired.';
        }
        if ($this->max_uses !== null && $this->used_count >= $this->max_uses) {
            return 'This code has reached its usage limit.';
        }
        if ($subtotal < $this->min_spend) {
            return 'Spend at least ₱' . number_format($this->min_spend, 0) . ' to use this code.';
        }

        return null;
    }

    public function discountFor(float $subtotal): float
    {
        return match ($this->type) {
            'percent' => round($subtotal * min($this->value, 100) / 100, 2),
            'fixed' => min($this->value, $subtotal),
            default => 0.0,
        };
    }
}
