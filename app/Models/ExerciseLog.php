<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class ExerciseLog extends Model
{
    use HasFactory;

   protected $fillable = [
    'user_id', 'type', 'exercise_date', 'start_time',
    'end_time', 'duration_minutes', 'distance',
    'steps', 'calories_burned', 'notes',
    'heart_rate_bpm', 'heart_rate_after_bpm',
];

    protected $casts = [
        'exercise_date' => 'date',
    ];

    // MET values for calorie calculation
    public static array $metValues = [
        'walking'  => 3.5,
        'running'  => 8.0,
        'cycling'  => 6.0,
        'swimming' => 7.0,
        'gym'      => 5.0,
        'other'    => 4.0,
    ];

    public function user()
    {
        return $this->belongsTo(User::class);
    }
}
