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
];

    // Relationship — a profile belongs to one user
    public function user()
    {
        return $this->belongsTo(User::class);
    }
}
