<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Celebration extends Model
{
    protected $fillable = ['user_id', 'title', 'occasion', 'date', 'recipient', 'guests', 'repeats_yearly', 'notes'];

    protected function casts(): array
    {
        return ['date' => 'date:Y-m-d', 'repeats_yearly' => 'boolean', 'guests' => 'integer'];
    }
}
