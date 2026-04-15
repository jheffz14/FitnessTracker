<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ExerciseType extends Model
{
      protected $fillable = ['name', 'category', 'unit', 'met_value', 'is_active'];

}
