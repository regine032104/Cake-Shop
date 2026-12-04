<?php

/*
 * Vercel serverless entry point (runtime: vercel-php).
 *
 * The deployment filesystem is read-only except /tmp, so Laravel's storage
 * directory and its bootstrap caches are pointed there before booting.
 * Uploaded images are stored in the database (media table), not on disk.
 */
$storage = '/tmp/storage';
foreach (['app', 'framework/cache/data', 'framework/views', 'framework/sessions', 'logs'] as $dir) {
    if (! is_dir("{$storage}/{$dir}")) {
        mkdir("{$storage}/{$dir}", 0755, true);
    }
}
$_ENV['LARAVEL_STORAGE_PATH'] = $_SERVER['LARAVEL_STORAGE_PATH'] = $storage;

// The function lives at /api/index.php, so PHP reports that as the script name and
// Symfony would treat "/api" as the base path, stripping it from every API route.
// Present the request as coming through public/index.php at the web root instead.
$_SERVER['SCRIPT_NAME'] = $_SERVER['PHP_SELF'] = '/index.php';
$_SERVER['SCRIPT_FILENAME'] = __DIR__ . '/../public/index.php';

require __DIR__ . '/../public/index.php';
