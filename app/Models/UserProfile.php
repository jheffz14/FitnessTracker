<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class UserProfile extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'birthday',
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
        'daily_steps_goal' => 'integer',
        'daily_calories_goal' => 'integer',
        'daily_active_minutes_goal' => 'integer',
        'is_dark_mode' => 'boolean',
        'birthday' => 'date:Y-m-d',
    ];

    // Relationship — a profile belongs to one user
    public function user()
    {
        return $this->belongsTo(User::class);
    }
}
