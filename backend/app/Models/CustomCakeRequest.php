<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class CustomCakeRequest extends Model
{
    public const STATUSES = ['new', 'reviewing', 'quoted', 'accepted', 'declined', 'ordered'];

    protected $fillable = [
        'reference_code', 'user_id', 'name', 'email', 'phone', 'config', 'estimated_price',
        'quoted_price', 'reference_media_id', 'event_date', 'status', 'admin_notes',
    ];

    protected function casts(): array
    {
        return [
            'config' => 'array',
            'estimated_price' => 'float',
            'quoted_price' => 'float',
            'event_date' => 'date:Y-m-d',
        ];
    }

    protected $appends = ['reference_image_url'];

    public function getReferenceImageUrlAttribute(): ?string
    {
        return $this->reference_media_id ? '/api/media/' . $this->reference_media_id : null;
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
