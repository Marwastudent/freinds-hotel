<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Product;
use Illuminate\Http\Request;

class ProductController extends Controller
{
    // GET /api/products
    public function index(Request $request)
    {
        $query = Product::with('category');

        // Search
        if ($search = $request->get('search')) {
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                  ->orWhere('description', 'like', "%{$search}%");
            });
        }

        // Filter by category
        if ($categoryId = $request->get('category_id')) {
            $query->where('category_id', $categoryId);
        }

        // Filter by price range
        if ($minPrice = $request->get('min_price')) {
            $query->where('price', '>=', $minPrice);
        }
        if ($maxPrice = $request->get('max_price')) {
            $query->where('price', '<=', $maxPrice);
        }

        // Sort
        $sort = $request->get('sort', 'created_at');
        $order = $request->get('order', 'desc');
        $allowedSorts = ['price', 'name', 'rating', 'review_count', 'created_at'];
        if (in_array($sort, $allowedSorts)) {
            $query->orderBy($sort, $order);
        }

        // Active only for non-admin
        if (!$request->user() || !$request->user()->isAdmin()) {
            $query->where('is_active', true);
        }

        $products = $query->paginate($request->get('per_page', 12));

        return response()->json($products);
    }

    // GET /api/products/{product}
    public function show(Product $product)
    {
        $product->load(['category', 'reviews.user']);

        return response()->json($product);
    }

    // POST /api/products (admin)
    public function store(Request $request)
    {
        $request->validate([
            'name'        => 'required|string|max:255',
            'description' => 'required|string',
            'price'       => 'required|numeric|min:0',
            'category_id' => 'required|exists:categories,id',
            'stock'       => 'required|integer|min:0',
            'image'       => 'required|string',
        ]);

        $product = Product::create($request->all());

        return response()->json([
            'message' => 'Produit créé avec succès',
            'product' => $product->load('category'),
        ], 201);
    }

    // PUT /api/products/{product} (admin)
    public function update(Request $request, Product $product)
    {
        $request->validate([
            'name'        => 'sometimes|string|max:255',
            'description' => 'sometimes|string',
            'price'       => 'sometimes|numeric|min:0',
            'category_id' => 'sometimes|exists:categories,id',
            'stock'       => 'sometimes|integer|min:0',
        ]);

        $product->update($request->all());

        return response()->json([
            'message' => 'Produit mis à jour',
            'product' => $product->load('category'),
        ]);
    }

    // DELETE /api/products/{product} (admin)
    public function destroy(Product $product)
    {
        $product->delete();

        return response()->json(['message' => 'Produit supprimé']);
    }
}
