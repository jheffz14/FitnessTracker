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
            'age'                        => 'nullable|integer|min:1|max:120',
            'weight'                     => 'nullable|numeric|min:1|max:500',
            'height'                     => 'nullable|numeric|min:1|max:300',
            'gender'                     => 'nullable|in:male,female,other',
            'fitness_goal'               => 'nullable|in:lose_weight,build_muscle,improve_endurance,stay_active',
            'daily_steps_goal'           => 'nullable|integer|min:100|max:100000',
            'daily_calories_goal'        => 'nullable|integer|min:50|max:10000',
            'daily_active_minutes_goal'  => 'nullable|integer|min:1|max:1440',
            'target_weight'              => 'nullable|numeric|min:1|max:500',
        ]);

        $profile = $request->user()->profile()->updateOrCreate(
            ['user_id' => $request->user()->id],
            $validated
        );

        return response()->json($profile, 201);
    }
}
