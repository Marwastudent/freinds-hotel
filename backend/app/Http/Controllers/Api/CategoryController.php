<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Category;
use Illuminate\Http\Request;

class CategoryController extends Controller
{
    public function index()
    {
        return response()->json(Category::withCount('products')->get());
    }

    public function store(Request $request)
    {
        $request->validate(['name' => 'required|string|max:255|unique:categories']);
        $category = Category::create($request->only(['name', 'description', 'image']));
        return response()->json(['message' => 'Catégorie créée', 'category' => $category], 201);
    }

    public function update(Request $request, Category $category)
    {
        $request->validate(['name' => 'sometimes|string|max:255']);
        $category->update($request->only(['name', 'description', 'image']));
        return response()->json(['message' => 'Catégorie modifiée', 'category' => $category]);
    }

    public function destroy(Category $category)
    {
        $category->delete();
        return response()->json(['message' => 'Catégorie supprimée']);
    }
}
