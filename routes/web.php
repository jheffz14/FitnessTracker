<?php

use Illuminate\Foundation\Application;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\GeminiController;
use Inertia\Inertia;

Route::get('/',          fn() => redirect('/login'));
Route::get('/login',     fn() => Inertia::render('Auth/Login'))->name('login');
Route::get('/register',  fn() => Inertia::render('Auth/Register'))->name('register');
Route::get('/dashboard', fn() => Inertia::render('Dashboard'))->name('dashboard');
Route::get('/exercise',  fn() => Inertia::render('Exercise'))->name('exercise');
Route::get('/heart-rate',fn() => Inertia::render('HeartRate'))->name('heart-rate');
Route::get('/profile',   fn() => Inertia::render('Profile'))->name('profile');
Route::get('/test-ai', [GeminiController::class, 'testAi']);
Route::get('/admin/users', function () {
    return Inertia::render('AdminUsers');
});
Route::get('/admin/exercise-types', function () {
    return Inertia::render('AdminExerciseTypes');
});
