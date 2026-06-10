<?php

return [
    'default' => env('DB_CONNECTION', 'mongodb'),

    'connections' => [
        // ... koneksi default sqlite, mysql, dll bisa dipertahankan

        'mongodb' => [
            'driver' => 'mongodb',
            'dsn' => 'mongodb://' . env('DB_USERNAME', '') . ':' . env('DB_PASSWORD', '') . '@' . env('DB_HOST', 'localhost') . ':' . env('DB_PORT', '27017') . '/' . env('DB_DATABASE', 'keranjang_db') . '?authSource=' . env('DB_AUTHENTICATION_DATABASE', 'admin'),
            'database' => env('DB_DATABASE', 'keranjang_db'),
        ],
    ],
    // ... migrations, redis, dll
];