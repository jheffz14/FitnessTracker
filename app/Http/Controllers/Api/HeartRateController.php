<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;

class HeartRateController extends Controller
{
    // GET /api/heart-rates
    public function index(Request $request)
    {
        $heartRates = $request->user()
            ->heartRates()
            ->orderBy('recorded_at', 'desc')
            ->limit(50)
            ->get();

        return response()->json($heartRates);
    }

    // POST /api/heart-rates
    public function store(Request $request)
    {
        $validated = $request->validate([
            'bpm'         => 'required|integer|min:20|max:300',
            'resting_bpm' => 'nullable|integer|min:20|max:300',
            'status'      => 'nullable|in:normal,elevated,high',
            'recorded_at' => 'required|date',
        ]);

        $heartRate = $request->user()->heartRates()->create($validated);
        return response()->json($heartRate, 201);
    }

    // DELETE /api/heart-rates/{id}
    public function destroy(Request $request, $id)
    {
        $heartRate = $request->user()->heartRates()->findOrFail($id);
        $heartRate->delete();
        return response()->json(['message' => 'Record deleted']);
    }
}
