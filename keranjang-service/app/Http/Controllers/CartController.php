<?php
namespace App\Http\Controllers;
use Illuminate\Http\Request;
use App\Models\Cart;

class CartContxroller extends Controller
{
    public function health()
    {
        return response()->json([
            'service' => 'keranjang-service',
            'language' => 'PHP',
            'framework' => 'Laravel',
            'database' => 'MongoDB',
            'status' => 'running'
        ]);
    }

    public function index($userId)
    {
        $items = Cart::where('user_id', $userId)->get();
        return response()->json(['data' => $items]);
    }

    public function store(Request $request)
    {
        $request->validate([
            'user_id' => 'required|string',
            'product_id' => 'required|integer',
            'nama' => 'required|string',
            'harga' => 'required|integer',
            'quantity' => 'required|integer|min:1'
        ]);

        $cart = Carts::where('user_id', $request->user_id)
                    ->where('product_id', $request->product_id)
                    ->first();

        if ($cart) {
            $cart->quantity += $request->quantity;
            $cart->save();
        } else {
            $cart = Carts::create($request->all());
        }

        return response()->json(['message' => 'Cart updated', 'data' => $cart], 200);
    }

    public function destroyItem($userId, $productId)
    {
        Carts::where('user_id', $userId)
            ->where('product_id', $productId)
            ->delete();
        return response()->json(['message' => 'Item removed']);
    }

    public function destroyAll($userId)
    {
        Carts::where('user_id', $userId)->delete();
        return response()->json(['message' => 'Cart cleared']);
    }
}