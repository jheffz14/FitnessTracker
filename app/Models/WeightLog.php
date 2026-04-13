<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class WeightLog extends Model
{
    use HasFactory;

    protected $fillable = ['user_id', 'weight', 'recorded_date', 'notes'];

    protected $casts = ['recorded_date' => 'date'];

    public function user()
    {
        return $this->belongsTo(User::class);
    }
}
