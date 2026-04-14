<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;

class ActivityController extends Controller
{
    // GET /api/activities
    public function index(Request $request)
    {
        $activities = $request->user()
            ->activities()
            ->orderBy('recorded_date', 'desc')
            ->get();

        return response()->json($activities);
    }

    // POST /api/activities
    public function store(Request $request)
    {
        $validated = $request->validate([
            'steps'          => 'required|integer|min:0',
            'distance'       => 'required|numeric|min:0',
            'calories'       => 'required|integer|min:0',
            'start_time'    => 'required|date',   // ← validate these instead
             'end_time'      => 'required|date',   // ←
            'recorded_date'  => 'required|date',
        ]);

         // Auto-calculate active minutes from start and end time
    $start = \Carbon\Carbon::parse($validated['start_time']);
    $end   = \Carbon\Carbon::parse($validated['end_time']);
    $validated['active_minutes'] = (int) $start->diffInMinutes($end);

    // Remove start/end time — not stored separately
    unset($validated['start_time'], $validated['end_time']);

    $activity = $request->user()->activities()->create($validated);
    return response()->json($activity, 201);
    }

    // GET /api/activities/{id}
    public function show(Request $request, $id)
    {
        $activity = $request->user()->activities()->findOrFail($id);
        return response()->json($activity);
    }

    // PUT /api/activities/{id}
    public function update(Request $request, $id)
    {
        $activity = $request->user()->activities()->findOrFail($id);

        $validated = $request->validate([
            'steps'          => 'sometimes|integer|min:0',
            'distance'       => 'sometimes|numeric|min:0',
            'calories'       => 'sometimes|integer|min:0',
             'start_time'    => 'required|date',   // ← validate these instead
             'end_time'      => 'required|date',   // ←
            'recorded_date'  => 'sometimes|date',
        ]);


    if (isset($validated['start_time']) && isset($validated['end_time'])) {
        $start = \Carbon\Carbon::parse($validated['start_time']);
        $end   = \Carbon\Carbon::parse($validated['end_time']);
        $validated['active_minutes'] = (int) $start->diffInMinutes($end);
        unset($validated['start_time'], $validated['end_time']);
    }

    $activity->update($validated);
    return response()->json($activity);
    }

    // DELETE /api/activities/{id}
    public function destroy(Request $request, $id)
    {
        $activity = $request->user()->activities()->findOrFail($id);
        $activity->delete();
        return response()->json(['message' => 'Activity deleted']);
    }
}
