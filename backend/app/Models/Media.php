<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;

/**
 * Binary uploads (reference photos, admin product photos) stored in the database.
 * Serverless hosts such as Vercel have no persistent disk, so this keeps uploads
 * durable without requiring a separate object-storage account.
 */
class Media extends Model
{
    use HasUuids;

    protected $fillable = ['user_id', 'purpose', 'original_name', 'mime', 'size', 'data'];

    protected $hidden = ['data'];

    public function url(): string
    {
        return '/api/media/' . $this->id;
    }
}
