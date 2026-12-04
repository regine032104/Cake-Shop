<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Product extends Model
{
    public const AVAILABILITY = ['available', 'made_to_order', 'limited', 'sold_out'];

    protected $fillable = [
        'category_id', 'name', 'slug', 'tagline', 'description', 'price', 'compare_at_price',
        'sizes', 'flavors', 'ingredients', 'allergens', 'servings', 'prep_time_hours',
        'lead_time_days', 'availability', 'stock', 'occasions', 'styles', 'customization',
        'images', 'collection', 'is_featured', 'is_bestseller', 'is_signature', 'is_seasonal',
        'is_active', 'rating', 'reviews_count', 'sold_count',
    ];

    protected function casts(): array
    {
        return [
            'price' => 'float',
            'compare_at_price' => 'float',
            'sizes' => 'array',
            'flavors' => 'array',
            'allergens' => 'array',
            'occasions' => 'array',
            'styles' => 'array',
            'customization' => 'array',
            'images' => 'array',
            'is_featured' => 'boolean',
            'is_bestseller' => 'boolean',
            'is_signature' => 'boolean',
            'is_seasonal' => 'boolean',
            'is_active' => 'boolean',
            'rating' => 'float',
            'stock' => 'integer',
            'prep_time_hours' => 'integer',
            'lead_time_days' => 'integer',
            'reviews_count' => 'integer',
            'sold_count' => 'integer',
        ];
    }

    public function category(): BelongsTo
    {
        return $this->belongsTo(Category::class);
    }

    public function reviews(): HasMany
    {
        return $this->hasMany(Review::class);
    }

    public function scopeActive(Builder $query): Builder
    {
        return $query->where('is_active', true);
    }

    public function isPurchasable(): bool
    {
        if (! $this->is_active || $this->availability === 'sold_out') {
            return false;
        }

        return $this->stock === null || $this->stock > 0;
    }

    /** Price for a given size label; falls back to the base price. */
    public function priceForSize(?string $label): float
    {
        foreach ($this->sizes ?? [] as $size) {
            if (($size['label'] ?? null) === $label) {
                return (float) $size['price'];
            }
        }

        return (float) $this->price;
    }

    public function primaryImage(): ?string
    {
        return $this->images[0]['url'] ?? null;
    }

    public function recalculateRating(): void
    {
        $approved = $this->reviews()->where('status', 'approved');
        $this->forceFill([
            'rating' => round((float) $approved->avg('rating'), 1),
            'reviews_count' => $approved->count(),
        ])->save();
    }
}
