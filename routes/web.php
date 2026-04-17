<?php

use Illuminate\Foundation\Application;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\GeminiController;
use Inertia\Inertia;

// 1. Public Routes (Accessible by anyone)
Route::get('/',          fn() => redirect('/login'));
Route::get('/login',     fn() => Inertia::render('Auth/Login'))->name('login');
Route::get('/register',  fn() => Inertia::render('Auth/Register'))->name('register');

// 2. Protected Routes (Must be logged in to see these)
Route::middleware(['auth', 'verified'])->group(function () {

    Route::get('/dashboard',  fn() => Inertia::render('Dashboard'))->name('dashboard');
    Route::get('/exercise',   fn() => Inertia::render('Exercise'))->name('exercise');
    Route::get('/heart-rate', fn() => Inertia::render('HeartRate'))->name('heart-rate');
    Route::get('/profile',    fn() => Inertia::render('Profile'))->name('profile');

    // NEW WEIGHT LOG ROUTE
    Route::get('/weight-log', fn() => Inertia::render('WeightLog'))->name('weight-log');

    // Admin Routes (Also protected by auth)
    Route::get('/admin/users',          fn() => Inertia::render('AdminUsers'));
    Route::get('/admin/exercise-types', fn() => Inertia::render('AdminExerciseTypes'));
});


