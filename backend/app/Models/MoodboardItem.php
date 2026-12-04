<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class MoodboardItem extends Model
{
    protected $fillable = ['user_id', 'type', 'title', 'data', 'media_id'];

    protected $appends = ['image_url'];

    protected function casts(): array
    {
        return ['data' => 'array'];
    }

    public function getImageUrlAttribute(): ?string
    {
        return $this->media_id ? '/api/media/' . $this->media_id : null;
    }
}
