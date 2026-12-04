<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Review extends Model
{
    protected $fillable = ['product_id', 'user_id', 'name', 'rating', 'title', 'body', 'occasion', 'status', 'is_sample'];

    protected function casts(): array
    {
        return ['rating' => 'integer', 'is_sample' => 'boolean'];
    }

    public function product(): BelongsTo
    {
        return $this->belongsTo(Product::class);
    }
}
