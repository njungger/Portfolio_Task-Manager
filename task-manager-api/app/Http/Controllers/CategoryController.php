<?php

namespace App\Http\Controllers;

use App\Models\Category;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

// Kategori dipakai bersama oleh semua user yang login (tidak ada user_id).
class CategoryController extends Controller
{
    public function index()
    {
        return response()->json(Category::withCount('tasks')->orderBy('name')->get(), 200);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:100|unique:categories,name',
        ]);

        return response()->json(Category::create($validated), 201);
    }

    public function show(Category $category)
    {
        return response()->json($category->loadCount('tasks'), 200);
    }

    public function update(Request $request, Category $category)
    {
        $validated = $request->validate([
            'name' => [
                'required', 'string', 'max:100',
                // abaikan baris miliknya sendiri agar nama yang sama tidak dianggap duplikat
                Rule::unique('categories', 'name')->ignore($category->id),
            ],
        ]);

        $category->update($validated);

        return response()->json($category, 200);
    }

    public function destroy(Category $category)
    {
        $category->delete(); // baris pivot ikut terhapus (cascadeOnDelete)

        return response()->json(null, 204);
    }
}
