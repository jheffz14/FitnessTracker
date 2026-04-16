<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class UserProfile extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'age',
        'weight',
        'height',
        'gender',
        'fitness_goal',
        'daily_steps_goal',
        'daily_calories_goal',
        'daily_active_minutes_goal',
        'target_weight',
        'is_dark_mode', // 1. Make sure this is in fillable!
    ];

    // 2. ADD THIS SECTION
    // This tells Laravel: "Always treat this column as a true boolean (true/false)"
    protected $casts = [
        'is_dark_mode' => 'boolean',
    ];

    // Relationship — a profile belongs to one user
    public function user()
    {
        return $this->belongsTo(User::class);
    }
}
