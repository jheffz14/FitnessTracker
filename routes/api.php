<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\UserProfileController;
use App\Http\Controllers\Api\ExerciseLogController;
use App\Http\Controllers\Api\HeartRateController;
use App\Http\Controllers\Api\StatsController;
use App\Http\Controllers\Api\WeightLogController;
use App\Http\Controllers\AdminController;
use App\Http\Controllers\Api\ExerciseTypeController;

// Public - users can fetch active exercise types
Route::middleware('auth:sanctum')->group(function () {
    Route::get('/exercise-types', [ExerciseTypeController::class, 'index']);
});

// Admin only
Route::middleware(['auth:sanctum', 'isAdmin'])->group(function () {
    Route::get('/admin/exercise-types',         [ExerciseTypeController::class, 'adminIndex']);
    Route::post('/admin/exercise-types',        [ExerciseTypeController::class, 'store']);
    Route::put('/admin/exercise-types/{id}',    [ExerciseTypeController::class, 'update']);
    Route::delete('/admin/exercise-types/{id}', [ExerciseTypeController::class, 'destroy']);
});
use Illuminate\Support\Facades\Route;

// Public routes
Route::post('/register', [AuthController::class, 'register']);
Route::post('/login',    [AuthController::class, 'login']);

// Protected routes
Route::middleware('auth:sanctum')->group(function () {

    // Auth
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/me',      [AuthController::class, 'me']);

    // Profile
    Route::get('/profile',  [UserProfileController::class, 'show']);
    Route::post('/profile', [UserProfileController::class, 'store']);

    // Exercise logs (unified)
    Route::get('/exercise-logs',         [ExerciseLogController::class, 'index']);
    Route::post('/exercise-logs',        [ExerciseLogController::class, 'store']);
    Route::get('/exercise-logs/{id}',    [ExerciseLogController::class, 'show']);
    Route::delete('/exercise-logs/{id}', [ExerciseLogController::class, 'destroy']);

    // Heart rates
    Route::get('/heart-rates',           [HeartRateController::class, 'index']);
    Route::post('/heart-rates',          [HeartRateController::class, 'store']);
    Route::delete('/heart-rates/{id}',   [HeartRateController::class, 'destroy']);

    // Weight logs
    Route::get('/weight-logs',           [WeightLogController::class, 'index']);
    Route::post('/weight-logs',          [WeightLogController::class, 'store']);
    Route::delete('/weight-logs/{id}',   [WeightLogController::class, 'destroy']);

    // Stats
    Route::prefix('stats')->group(function () {
        Route::get('/summary', [StatsController::class, 'summary']);
        Route::get('/daily',   [StatsController::class, 'daily']);
        Route::get('/weekly',  [StatsController::class, 'weekly']);
        Route::get('/monthly', [StatsController::class, 'monthly']);
    });

  //middle ware isAdmin
  Route::middleware(['auth:sanctum', 'isAdmin'])->group(function () {
    Route::get('/admin/users', [AdminController::class, 'index']);
    Route::put('/admin/users/{id}/role', [AdminController::class, 'updateRole']);
    Route::delete('/admin/users/{id}', [AdminController::class, 'destroy']);
    });

   // Public - users can fetch active exercise types
Route::middleware('auth:sanctum')->group(function () {
    Route::get('/exercise-types', [ExerciseTypeController::class, 'index']);
});

// Admin only
Route::middleware(['auth:sanctum', 'isAdmin'])->group(function () {
    Route::get('/admin/exercise-types',         [ExerciseTypeController::class, 'adminIndex']);
    Route::post('/admin/exercise-types',        [ExerciseTypeController::class, 'store']);
    Route::put('/admin/exercise-types/{id}',    [ExerciseTypeController::class, 'update']);
    Route::delete('/admin/exercise-types/{id}', [ExerciseTypeController::class, 'destroy']);
});



});
