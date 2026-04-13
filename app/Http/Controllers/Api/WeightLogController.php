<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;

class WeightLogController extends Controller
{
    public function index(Request $request)
    {
        $logs = $request->user()
            ->weightLogs()
            ->orderBy('recorded_date', 'desc')
            ->get();

        return response()->json($logs);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'weight'        => 'required|numeric|min:1|max:500',
            'recorded_date' => 'required|date',
            'notes'         => 'nullable|string|max:255',
        ]);

        $log = $request->user()->weightLogs()->create($validated);
        return response()->json($log, 201);
    }

    public function destroy(Request $request, $id)
    {
        $log = $request->user()->weightLogs()->findOrFail($id);
        $log->delete();
        return response()->json(['message' => 'Weight log deleted']);
    }
}
