<?php

namespace App\Models;

// use Illuminate\Contracts\Auth\MustVerifyEmail;
use Database\Factories\UserFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;

class User extends Authenticatable
{
    /** @use HasFactory<UserFactory> */
     use HasApiTokens, HasFactory, Notifiable;
    /**
     * The attributes that are mass assignable.
     *
     * @var list<string>
     */
    protected $fillable = [
        'name',
        'email',
        'password',
    ];

    /**
     * The attributes that should be hidden for serialization.
     *
     * @var list<string>
     */
    protected $hidden = [
        'password',
        'remember_token',
    ];

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
        ];
    }

    // Add these relationships to your User model
public function profile()
{
    return $this->hasOne(UserProfile::class);
}

public function activities()
{
    return $this->hasMany(Activity::class);
}

public function heartRates()
{
    return $this->hasMany(HeartRate::class);
}

public function workouts()
{
    return $this->hasMany(Workout::class);
}

public function weightLogs()
{
    return $this->hasMany(WeightLog::class);
}

public function exerciseLogs()
{
    return $this->hasMany(ExerciseLog::class);
}

}
