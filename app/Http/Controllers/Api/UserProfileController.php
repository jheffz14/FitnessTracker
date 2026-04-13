<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;

class UserProfileController extends Controller
{
    // GET /api/profile
    public function show(Request $request)
    {
        $profile = $request->user()->profile;

        if (!$profile) {
            return response()->json(['message' => 'Profile not found'], 404);
        }

        return response()->json($profile);
    }

    // POST /api/profile
    public function store(Request $request)
    {
        $validated = $request->validate([
            'age'          => 'nullable|integer|min:1|max:120',
            'weight'       => 'nullable|numeric|min:1|max:500',
            'height'       => 'nullable|numeric|min:1|max:300',
            'gender'       => 'nullable|in:male,female,other',
            'fitness_goal' => 'nullable|in:lose_weight,build_muscle,improve_endurance,stay_active',
        ]);

        $profile = $request->user()->profile()->updateOrCreate(
            ['user_id' => $request->user()->id],
            $validated
        );

        return response()->json($profile, 201);
    }
}
