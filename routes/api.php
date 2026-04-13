<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\UserProfileController;
use App\Http\Controllers\Api\ActivityController;
use App\Http\Controllers\Api\HeartRateController;
use App\Http\Controllers\Api\WorkoutController;
use App\Http\Controllers\Api\StatsController;
use App\Http\Controllers\Api\WeightLogController;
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

    // Stats:
Route::prefix('stats')->group(function () {
    Route::get('/summary', [StatsController::class, 'summary']);
    Route::get('/daily',   [StatsController::class, 'daily']);
    Route::get('/weekly',  [StatsController::class, 'weekly']);
    Route::get('/monthly', [StatsController::class, 'monthly']);
});

Route::apiResource('/weight-logs', WeightLogController::class)->only(['index', 'store', 'destroy']);


});

