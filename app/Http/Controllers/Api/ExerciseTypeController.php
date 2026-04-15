<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\ExerciseType;
use Illuminate\Http\Request;

class ExerciseTypeController extends Controller
{
    // Public - all users can view active types
   public function index()
{
    return response()->json(
        ExerciseType::where('is_active', true)
                    ->orderBy('category')
                    ->orderBy('name')
                    ->get(['id', 'name', 'category', 'unit', 'met_value'])  // added met_value
    );
}

    // Admin only - view all including inactive
   public function adminIndex(Request $request)
{
    $query = ExerciseType::query();

    // Search
    if ($request->filled('search')) {
        $query->where(function($q) use ($request) {
            $q->where('name', 'ilike', '%' . $request->search . '%')
              ->orWhere('category', 'ilike', '%' . $request->search . '%')
              ->orWhere('unit', 'ilike', '%' . $request->search . '%');
        });
    }

    $types = $query->orderBy('category')
                   ->orderBy('name')
                   ->paginate(10);

    return response()->json($types);
}

    // Admin only - create new type
    public function store(Request $request)
    {
        $request->validate([
            'name'     => 'required|string|unique:exercise_types,name',
            'category' => 'required|string',
            'unit'     => 'required|string',
        ]);

        $type = ExerciseType::create([
            'name'      => $request->name,
            'category'  => $request->category,
            'unit'      => $request->unit,
            'is_active' => true,
        ]);

        return response()->json($type, 201);
    }

    // Admin only - update type
    public function update(Request $request, $id)
    {
        $type = ExerciseType::findOrFail($id);

        $request->validate([
            'name'      => 'sometimes|string|unique:exercise_types,name,' . $id,
            'category'  => 'sometimes|string',
            'unit'      => 'sometimes|string',
            'is_active' => 'sometimes|boolean',
        ]);

        $type->update($request->only('name', 'category', 'unit', 'is_active'));

        return response()->json($type);
    }

    // Admin only - delete type
    public function destroy($id)
    {
        $type = ExerciseType::findOrFail($id);
        $type->delete();

        return response()->json(['message' => 'Exercise type deleted.']);
    }


}
