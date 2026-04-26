<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Services\OtpService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\Str;

class AuthController extends Controller
{
    private OtpService $otpService;

    public function __construct(OtpService $otpService)
    {
        $this->otpService = $otpService;
    }

    /**
     * Step 1: Register - Validate data and send OTP
     */
    public function register(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|string|email|unique:users',
            'password' => 'required|string|min:8|confirmed',
            'gender' => 'required|in:male,female,other',
        ]);

        // Store registration data in cache for 10 minutes (OTP expiry + buffer)
        $cacheKey = "registration_pending:{$validated['email']}";
        Cache::put($cacheKey, [
            'name' => $validated['name'],
            'email' => $validated['email'],
            'password' => Hash::make($validated['password']),
            'gender' => $validated['gender'],
        ], now()->addMinutes(10));

        // Generate and send OTP
        $result = $this->otpService->generateAndSend($validated['email']);

        if (! $result['success']) {
            Cache::forget($cacheKey);

            return response()->json([
                'success' => false,
                'message' => $result['message'],
            ], 500);
        }

        return response()->json([
            'success' => true,
            'message' => 'OTP sent to your email',
            'email' => $validated['email'],
        ], 200);
    }

    /**
     * Step 2: Verify OTP - Verify OTP and create user account
     */
    public function verifyOtp(Request $request)
    {
        $request->validate([
            'email' => 'required|string|email',
            'code' => 'required|string|size:6',
        ]);

        $email = $request->email;
        $code = $request->code;

        // Verify OTP
        $result = $this->otpService->verify($email, $code);

        if (! $result['success']) {
            return response()->json([
                'success' => false,
                'message' => $result['message'],
            ], 400);
        }

        // Get registration data from cache
        $cacheKey = "registration_pending:{$email}";
        $regData = Cache::get($cacheKey);

        if (! $regData) {
            return response()->json([
                'success' => false,
                'message' => 'Registration data expired. Please register again.',
            ], 400);
        }

        // Create user
        $user = User::create([
            'name' => $regData['name'],
            'email' => $regData['email'],
            'password' => $regData['password'],
            'role' => 'user',
            'email_verified_at' => now(),
        ]);

        // Create user profile
        $user->profile()->create([
            'gender' => $regData['gender'],
            'is_dark_mode' => false,
            'daily_steps_goal' => 8000,
        ]);

        // Clear cache
        Cache::forget($cacheKey);

        // Create token and return
        $token = $user->createToken('auth_token')->plainTextToken;

        return response()->json([
            'success' => true,
            'message' => 'Account created successfully',
            'user' => $user->load('profile'),
            'token' => $token,
        ], 201);
    }

    /**
     * Resend OTP
     */
    public function resendOtp(Request $request)
    {
        $request->validate([
            'email' => 'required|string|email',
        ]);

        $email = $request->email;

        // Rate limiting: Max 3 OTP requests per email per hour
        $rateLimitKey = "otp_resend:{$email}";
        if (RateLimiter::tooManyAttempts($rateLimitKey, 3)) {
            $seconds = RateLimiter::availableIn($rateLimitKey);
            return response()->json([
                'success' => false,
                'message' => "Too many OTP requests. Please try again in {$seconds} seconds.",
            ], 429);
        }

        RateLimiter::hit($rateLimitKey, 3600); // 1 hour throttle window

        // Check if email has pending registration
        $cacheKey = "registration_pending:{$email}";
        if (! Cache::has($cacheKey)) {
            return response()->json([
                'success' => false,
                'message' => 'No pending registration found. Please register again.',
            ], 400);
        }

        // Generate and send new OTP
        $result = $this->otpService->generateAndSend($email);

        return response()->json([
            'success' => $result['success'],
            'message' => $result['message'],
        ], $result['success'] ? 200 : 500);
    }

    public function login(Request $request)
    {
        $request->validate([
            'email' => 'required|email',
            'password' => 'required',
        ]);

        $key = Str::lower($request->email).'|'.$request->ip();

        if (RateLimiter::tooManyAttempts($key, 5)) {
            $seconds = RateLimiter::availableIn($key);

            return response()->json([
                'message' => "Too many login attempts. Try again in {$seconds} seconds.",
            ], 429);
        }

        if (! Auth::attempt($request->only('email', 'password'))) {
            RateLimiter::hit($key, 60);
            $attempts = RateLimiter::attempts($key);
            $remaining = 5 - $attempts;

            return response()->json([
                'message' => $remaining > 0
                    ? "Invalid credentials. {$remaining} attempts remaining."
                    : 'Too many login attempts. Try again in 1 minute.',
            ], 401);
        }

        RateLimiter::clear($key);

        /** @var User $user */
        $user = Auth::user();
        $user->load('profile');
        $token = $user->createToken('auth_token')->plainTextToken;

        return response()->json([
            'user' => $user,
            'token' => $token,
        ]);
    }

    public function logout(Request $request)
    {
        if ($request->user()) {
            $request->user()->tokens()->delete();
        }

        return response()->json(['message' => 'Logged out successfully']);
    }

    public function me(Request $request)
    {
        return response()->json($request->user()->load('profile'));
    }
}
