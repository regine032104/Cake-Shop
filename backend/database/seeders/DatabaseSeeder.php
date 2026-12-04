<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    /**
     * Every seeder here is idempotent: re-running it adds missing data
     * without deleting or duplicating existing records.
     */
    public function run(): void
    {
        $this->call([
            CatalogSeeder::class,
            StoreSeeder::class,
            AdminSeeder::class,
            DemoOrderSeeder::class,
        ]);
    }
}
