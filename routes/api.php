<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\UserProfileController;
use App\Http\Controllers\Api\ActivityController;
use App\Http\Controllers\Api\HeartRateController;
use App\Http\Controllers\Api\WorkoutController;
use Illuminate\Support\Facades\Route;

// Public routes (no token needed)
Route::post('/register', [AuthController::class, 'register']);
Route::post('/login',    [AuthController::class, 'login']);

// Protected routes (token required)
Route::middleware('auth:sanctum')->group(function () {

       //auth
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/me',      [AuthController::class, 'me']);

      // User Profile
    Route::get('/profile',  [UserProfileController::class, 'show']);
    Route::post('/profile', [UserProfileController::class, 'store']);

    // Activities
    Route::apiResource('/activities', ActivityController::class);

    // Heart Rates
    Route::get('/heart-rates',       [HeartRateController::class, 'index']);
    Route::post('/heart-rates',      [HeartRateController::class, 'store']);
    Route::delete('/heart-rates/{id}', [HeartRateController::class, 'destroy']);

    // Workouts
    Route::apiResource('/workouts', WorkoutController::class);
});

