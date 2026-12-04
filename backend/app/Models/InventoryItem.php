<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class InventoryItem extends Model
{
    protected $fillable = ['name', 'category', 'unit', 'quantity', 'reorder_level', 'cost_per_unit', 'supplier'];

    protected $appends = ['is_low'];

    protected function casts(): array
    {
        return ['quantity' => 'float', 'reorder_level' => 'float', 'cost_per_unit' => 'float'];
    }

    public function getIsLowAttribute(): bool
    {
        return $this->quantity <= $this->reorder_level;
    }
}
