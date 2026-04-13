<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;

class WorkoutController extends Controller
{
    // GET /api/workouts
    public function index(Request $request)
    {
        $workouts = $request->user()
            ->workouts()
            ->orderBy('started_at', 'desc')
            ->get();

        return response()->json($workouts);
    }

    // POST /api/workouts
    public function store(Request $request)
    {
        $validated = $request->validate([
            'type'       => 'required|in:running,walking,cycling,swimming,gym,other',
            'duration'   => 'required|integer|min:1',
            'distance'   => 'nullable|numeric|min:0',
            'calories'   => 'nullable|integer|min:0',
            'notes'      => 'nullable|string|max:500',
            'started_at' => 'required|date',
            'ended_at'   => 'nullable|date|after:started_at',
        ]);

        $workout = $request->user()->workouts()->create($validated);
        return response()->json($workout, 201);
    }

    // GET /api/workouts/{id}
    public function show(Request $request, $id)
    {
        $workout = $request->user()->workouts()->findOrFail($id);
        return response()->json($workout);
    }

    // PUT /api/workouts/{id}
    public function update(Request $request, $id)
    {
        $workout = $request->user()->workouts()->findOrFail($id);

        $validated = $request->validate([
            'type'       => 'sometimes|in:running,walking,cycling,swimming,gym,other',
            'duration'   => 'sometimes|integer|min:1',
            'distance'   => 'nullable|numeric|min:0',
            'calories'   => 'nullable|integer|min:0',
            'notes'      => 'nullable|string|max:500',
            'started_at' => 'sometimes|date',
            'ended_at'   => 'nullable|date',
        ]);

        $workout->update($validated);
        return response()->json($workout);
    }

    // DELETE /api/workouts/{id}
    public function destroy(Request $request, $id)
    {
        $workout = $request->user()->workouts()->findOrFail($id);
        $workout->delete();
        return response()->json(['message' => 'Workout deleted']);
    }
}
