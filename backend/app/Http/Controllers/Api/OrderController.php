<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\Cart;
use Illuminate\Http\Request;

class OrderController extends Controller
{
    // GET /api/orders (user's orders)
    public function index(Request $request)
    {
        $orders = Order::with('items.product')
            ->where('user_id', $request->user()->id)
            ->orderBy('created_at', 'desc')
            ->get();

        return response()->json($orders);
    }

    // POST /api/orders
    public function store(Request $request)
    {
        $request->validate([
            'address'  => 'required|string',
            'city'     => 'required|string',
            'zip_code' => 'required|string',
            'country'  => 'sometimes|string',
            'phone'    => 'sometimes|string',
        ]);

        $cartItems = Cart::with('product')
            ->where('user_id', $request->user()->id)
            ->get();

        if ($cartItems->isEmpty()) {
            return response()->json(['message' => 'Panier vide'], 400);
        }

        $total = $cartItems->sum(fn($item) => $item->product->price * $item->quantity);

        // Livraison gratuite au-dessus de 500 DH
        $shipping = $total >= 500 ? 0 : 30;
        $total += $shipping;

        $order = Order::create([
            'user_id'  => $request->user()->id,
            'total'    => $total,
            'status'   => 'pending',
            'address'  => $request->address,
            'city'     => $request->city,
            'zip_code' => $request->zip_code,
            'country'  => $request->country ?? 'Maroc',
            'phone'    => $request->phone,
            'notes'    => $request->notes,
        ]);

        foreach ($cartItems as $item) {
            $order->items()->create([
                'product_id' => $item->product_id,
                'quantity'   => $item->quantity,
                'price'      => $item->product->price,
            ]);

            // Décrémenter le stock
            $item->product->decrement('stock', $item->quantity);
        }

        // Vider le panier
        Cart::where('user_id', $request->user()->id)->delete();

        return response()->json([
            'message' => 'Commande passée avec succès',
            'order'   => $order->load('items.product'),
        ], 201);
    }

    // GET /api/orders/{order}
    public function show(Request $request, Order $order)
    {
        if ($order->user_id !== $request->user()->id && !$request->user()->isAdmin()) {
            abort(403);
        }

        return response()->json($order->load('items.product', 'user'));
    }

    // GET /api/admin/orders (all orders)
    public function allOrders()
    {
        $orders = Order::with('items.product', 'user')
            ->orderBy('created_at', 'desc')
            ->get();

        return response()->json($orders);
    }

    // PUT /api/orders/{order}/status (admin)
    public function updateStatus(Request $request, Order $order)
    {
        $request->validate([
            'status' => 'required|in:pending,confirmed,shipped,delivered,cancelled',
        ]);

        $order->update(['status' => $request->status]);

        return response()->json([
            'message' => 'Statut mis à jour',
            'order'   => $order,
        ]);
    }
}
