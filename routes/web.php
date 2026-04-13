<?php

use Illuminate\Foundation\Application;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/', fn() => redirect('/login'));
Route::get('/login',      fn() => Inertia::render('Auth/Login'))->name('login');
Route::get('/register',   fn() => Inertia::render('Auth/Register'))->name('register');
Route::get('/dashboard',  fn() => Inertia::render('Dashboard'))->name('dashboard');
Route::get('/activities', fn() => Inertia::render('Activity'))->name('activities');
Route::get('/heart-rate', fn() => Inertia::render('HeartRate'))->name('heart-rate');
Route::get('/workouts',   fn() => Inertia::render('Workout'))->name('workouts');
Route::get('/profile',    fn() => Inertia::render('Profile'))->name('profile');
