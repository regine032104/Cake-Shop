<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

/**
 * Creates (or promotes) the studio administrator from environment variables.
 * Credentials are never hard-coded: set ADMIN_EMAIL and ADMIN_PASSWORD in .env
 * (locally) or in your hosting provider's environment settings (production).
 */
class AdminSeeder extends Seeder
{
    public function run(): void
    {
        $email = Str::lower((string) env('ADMIN_EMAIL'));
        $password = (string) env('ADMIN_PASSWORD');

        if (! $email || strlen($password) < 12) {
            $this->command?->warn('AdminSeeder skipped: set ADMIN_EMAIL and an ADMIN_PASSWORD of 12+ characters.');

            return;
        }

        $admin = User::firstOrNew(['email' => $email]);
        if (! $admin->exists) {
            $admin->fill([
                'first_name' => 'Studio',
                'last_name' => 'Admin',
                'password' => $password,
            ]);
        }
        $admin->forceFill(['role' => 'admin', 'is_active' => true])->save();

        $this->command?->info("Admin ready: {$email}");
    }
}
