<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\ExerciseLog;
use Illuminate\Http\Request;
use Carbon\Carbon;

class ExerciseLogController extends Controller
{
    public function index(Request $request)
    {
        $logs = $request->user()
            ->exerciseLogs()
            ->orderBy('exercise_date', 'desc')
            ->orderBy('start_time', 'desc')
            ->get();

        return response()->json($logs);
    }

   public function store(Request $request)
{
    $validated = $request->validate([
        'type'                 => 'required|exists:exercise_types,name',
        'exercise_date'        => 'required|date',
        'start_time'           => 'required',
        'end_time'             => 'required',
        'distance'             => 'nullable|numeric|min:0',
        'steps'                => 'nullable|integer|min:0',
        'notes'                => 'nullable|string|max:500',
        'heart_rate_bpm'       => 'required|integer|min:30|max:250',
        'heart_rate_after_bpm' => 'nullable|integer|min:30|max:250',
    ]);

    $start           = Carbon::parse($validated['exercise_date'] . ' ' . $validated['start_time']);
    $end             = Carbon::parse($validated['exercise_date'] . ' ' . $validated['end_time']);
    $durationMinutes = (int) $start->diffInMinutes($end);

    if ($durationMinutes <= 0) {
        return response()->json(['message' => 'End time must be after start time.'], 422);
    }

    // Get MET from exercise_types table dynamically
    $exerciseType   = \App\Models\ExerciseType::where('name', $validated['type'])->first();
    $met            = $exerciseType?->met_value ?? 4.0;

    $profile        = $request->user()->profile;
    $weightKg       = $profile?->weight ?? 70;
    $durationHours  = $durationMinutes / 60;
    $caloriesBurned = (int) round($met * $weightKg * $durationHours);

    $log = $request->user()->exerciseLogs()->create([
        ...$validated,
        'duration_minutes' => $durationMinutes,
        'calories_burned'  => $caloriesBurned,
    ]);

    return response()->json($log, 201);
}

    public function show(Request $request, $id)
    {
        $log = $request->user()->exerciseLogs()->findOrFail($id);
        return response()->json($log);
    }

    public function destroy(Request $request, $id)
    {
        $log = $request->user()->exerciseLogs()->findOrFail($id);
        $log->delete();
        return response()->json(['message' => 'Exercise log deleted']);
    }
}
