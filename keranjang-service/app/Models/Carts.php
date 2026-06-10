<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Cart extends Model
{
    use HasFactory;

    // Tentukan nama tabel jika tidak mengikuti konvensi plural
    // protected $table = 'carts';

    // Field yang boleh diisi (mass assignment)
    protected $fillable = [
        'user_id',
        'product_id',
        'name',
        'harga',
        'quantity'
    ];
}