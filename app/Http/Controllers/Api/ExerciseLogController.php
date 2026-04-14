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
    'type'                 => 'required|in:walking,running,cycling,swimming,gym,other',
    'exercise_date'        => 'required|date',
    'start_time'           => 'required',
    'end_time'             => 'required',
    'distance'             => 'nullable|numeric|min:0',
    'steps'                => 'nullable|integer|min:0',
    'notes'                => 'nullable|string|max:500',
    'heart_rate_bpm'       => 'nullable|integer|min:30|max:250',
    'heart_rate_after_bpm' => 'nullable|integer|min:30|max:250',
]);

        // Auto-calculate duration in minutes
        $start           = Carbon::parse($validated['exercise_date'] . ' ' . $validated['start_time']);
        $end             = Carbon::parse($validated['exercise_date'] . ' ' . $validated['end_time']);
        $durationMinutes = (int) $start->diffInMinutes($end);

        if ($durationMinutes <= 0) {
            return response()->json(['message' => 'End time must be after start time.'], 422);
        }

        // Auto-calculate calories using MET formula
        // Calories = MET × weight(kg) × duration(hours)
        $profile         = $request->user()->profile;
        $weightKg        = $profile?->weight ?? 70; // default 70kg if no profile
        $met             = ExerciseLog::$metValues[$validated['type']] ?? 4.0;
        $durationHours   = $durationMinutes / 60;
        $caloriesBurned  = (int) round($met * $weightKg * $durationHours);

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
