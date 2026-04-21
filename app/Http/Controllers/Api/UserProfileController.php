<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;

class UserProfileController extends Controller
{
    public function show(Request $request)
    {
        $profile = $request->user()->profile;

        if (!$profile) {
            return response()->json(['message' => 'Profile not found'], 404);
        }

        return response()->json($profile);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            // 'age'                        => 'nullable|integer|min:1|max:120',
           'birthday' => 'nullable|date_format:Y-m-d|before:today',
            'weight'                     => 'nullable|numeric|min:1|max:500',
            'height'                     => 'nullable|numeric|min:1|max:300',
            'gender'                     => 'nullable|in:male,female,other',
            'fitness_goal'               => 'nullable|in:lose_weight,build_muscle,improve_endurance,stay_active',
            'daily_steps_goal'           => 'nullable|integer|min:100|max:1000000',
            'daily_calories_goal'        => 'nullable|integer|min:50|max:1000000',
            'daily_active_minutes_goal'  => 'nullable|integer|min:1|max:1000000',
            'target_weight'              => 'nullable|numeric|min:1|max:500',
            'is_dark_mode' => 'nullable|boolean', // Add this line here
        ]);

    // PUT IT HERE:
        // This forces the value to be a real boolean (true/false)
        // regardless of how JavaScript sent it.
        if ($request->has('is_dark_mode')) {
            $validated['is_dark_mode'] = filter_var($request->is_dark_mode, FILTER_VALIDATE_BOOLEAN);
        }

        $user = $request->user();

        // 1. Update or create the profile
        $profile = $user->profile()->updateOrCreate(
            ['user_id' => $user->id],
            $validated
        );

        // 2. Auto-Log Logic: If weight is provided, ensure a log entry exists
        if (!empty($validated['weight'])) {
            // Check if the user has ANY weight logs yet
            $hasLogs = $user->weightLogs()->exists();

            if (!$hasLogs) {
                // This is their first time setting a weight, so log it as the starting point
                $user->weightLogs()->create([
                    'weight'        => $validated['weight'],
                    'recorded_date' => now()->format('Y-m-d'),
                    'notes'         => 'Initial weight from profile setup'
                ]);
            }
        }

        return response()->json($profile, 201);
    }
}
