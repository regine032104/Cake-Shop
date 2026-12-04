<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;

class User extends Authenticatable
{
    /** @use HasFactory<\Database\Factories\UserFactory> */
    use HasFactory, Notifiable, HasApiTokens;

    /**
     * Role and is_active are intentionally NOT mass assignable, so a customer
     * can never promote themselves through a profile update.
     */
    protected $fillable = [
        'first_name',
        'last_name',
        'address',
        'city',
        'email',
        'phone_number',
        'birthday',
        'password',
    ];

    protected $hidden = [
        'password',
        'remember_token',
    ];

    protected $appends = ['name'];

    /** Defaults mirror the database so new (unsaved or un-refreshed) models behave correctly. */
    protected $attributes = ['role' => 'customer', 'is_active' => true];

    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'last_login_at' => 'datetime',
            'birthday' => 'date:Y-m-d',
            'is_active' => 'boolean',
            'password' => 'hashed',
        ];
    }

    public function getNameAttribute(): string
    {
        return trim($this->first_name . ' ' . $this->last_name);
    }

    public function isAdmin(): bool
    {
        return $this->role === 'admin';
    }

    public function orders(): HasMany
    {
        return $this->hasMany(Order::class);
    }

    public function wishlist(): HasMany
    {
        return $this->hasMany(WishlistItem::class);
    }

    public function moodboard(): HasMany
    {
        return $this->hasMany(MoodboardItem::class);
    }

    public function celebrations(): HasMany
    {
        return $this->hasMany(Celebration::class);
    }
}
