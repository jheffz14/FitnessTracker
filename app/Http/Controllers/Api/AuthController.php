<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\Str;

class AuthController extends Controller
{
    public function register(Request $request)
    {
        $validated = $request->validate([
            'name'     => 'required|string|max:255',
            'email'    => 'required|string|email|unique:users',
            'password' => 'required|string|min:8|confirmed',
        ]);

        $user = User::create([
            'name'     => $validated['name'],
            'email'    => $validated['email'],
            'password' => Hash::make($validated['password']),
        ]);

        // Load the profile (it will be null initially, but good for consistency)
        $user->load('profile');

        $token = $user->createToken('auth_token')->plainTextToken;

        return response()->json([
            'user'  => $user,
            'token' => $token,
        ], 201);
    }

    public function login(Request $request)
    {
        $request->validate([
            'email'    => 'required|email',
            'password' => 'required',
        ]);

        // Unique key per email + IP
        $key = Str::lower($request->email) . '|' . $request->ip();

        // Check if locked out
        if (RateLimiter::tooManyAttempts($key, 5)) {
            $seconds = RateLimiter::availableIn($key);
            return response()->json([
                'message' => "Too many login attempts. Try again in {$seconds} seconds."
            ], 429);
        }

        // Attempt login
        if (!Auth::attempt($request->only('email', 'password'))) {
            RateLimiter::hit($key, 60);

            $attempts  = RateLimiter::attempts($key);
            $remaining = 5 - $attempts;

            return response()->json([
                'message' => $remaining > 0
                    ? "Invalid credentials. {$remaining} attempts remaining."
                    : "Too many login attempts. Try again in 15 minutes."
            ], 401);
        }

        // --- APPLY THE CHANGES HERE ---

        // 1. Success — clear attempts
        RateLimiter::clear($key);

        // 2. Get the authenticated user and load their profile relationship
        /** @var \App\Models\User $user */
        $user = Auth::user();
        $user->load('profile');

        // 3. Create the token
        $token = $user->createToken('auth_token')->plainTextToken;

        // 4. Return the user (now including the profile with is_dark_mode)
        return response()->json([
            'user'  => $user,
            'token' => $token,
        ]);
    }

    public function logout(Request $request)
    {
        if ($request->user()) {
            $request->user()->tokens()->delete();
        }

        return response()->json([
            'message' => 'Logged out successfully',
        ]);
    }

    public function me(Request $request)
    {
        // Load the profile alongside the user data on page refresh!
        return response()->json($request->user()->load('profile'));
    }
}
