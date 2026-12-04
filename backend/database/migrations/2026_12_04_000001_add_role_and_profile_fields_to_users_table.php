<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Extends the original users table without touching existing records:
 * - role: customer | admin (all existing users become customers)
 * - address / phone become optional so quick sign-ups are possible
 * - is_active lets admins suspend an account without deleting data
 */
return new class extends Migration {
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->string('role', 20)->default('customer')->after('email')->index();
            $table->boolean('is_active')->default(true)->after('role');
            $table->string('city')->nullable()->after('address');
            $table->date('birthday')->nullable()->after('phone_number');
            $table->timestamp('last_login_at')->nullable();
        });

        Schema::table('users', function (Blueprint $table) {
            $table->string('address')->nullable()->change();
            $table->string('phone_number')->nullable()->change();
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn(['role', 'is_active', 'city', 'birthday', 'last_login_at']);
        });
    }
};
