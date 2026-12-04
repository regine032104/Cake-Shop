<?php

namespace App\Support;

use Illuminate\Support\Facades\DB;

/** Small helpers that keep raw SQL portable across MySQL, PostgreSQL and SQLite. */
class Sql
{
    /** Lower-cased text form of a JSON column, for LIKE searches. */
    public static function jsonText(string $column): string
    {
        $type = DB::connection()->getDriverName() === 'mysql' ? 'CHAR' : 'TEXT';

        return "LOWER(CAST({$column} AS {$type}))";
    }

    /** Expression grouping a timestamp column by calendar day. */
    public static function day(string $column): string
    {
        return match (DB::connection()->getDriverName()) {
            'pgsql' => "TO_CHAR({$column}, 'YYYY-MM-DD')",
            'mysql' => "DATE_FORMAT({$column}, '%Y-%m-%d')",
            default => "strftime('%Y-%m-%d', {$column})",
        };
    }

    public static function month(string $column): string
    {
        return match (DB::connection()->getDriverName()) {
            'pgsql' => "TO_CHAR({$column}, 'YYYY-MM')",
            'mysql' => "DATE_FORMAT({$column}, '%Y-%m')",
            default => "strftime('%Y-%m', {$column})",
        };
    }
}
