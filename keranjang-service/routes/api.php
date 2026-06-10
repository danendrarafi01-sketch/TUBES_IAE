<?php
use App\Http\Controllers\CartController;

Route::get('/health', [CartController::class, 'health']);
Route::get('/cart/{userId}', [CartController::class, 'index']);
Route::post('/cart', [CartController::class, 'store']);
Route::delete('/cart/{userId}/{productId}', [CartController::class, 'destroyItem']);
Route::delete('/cart/{userId}', [CartController::class, 'destroyAll']);