<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Support\Facades\DB;
use Illuminate\Database\Seeder;

class ExerciseTypeSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
              $types = [
            ['name' => 'Running',          'category' => 'Cardio',    'unit' => 'km'],
            ['name' => 'Walking',          'category' => 'Cardio',    'unit' => 'km'],
            ['name' => 'Cycling',          'category' => 'Cardio',    'unit' => 'km'],
            ['name' => 'Swimming',         'category' => 'Cardio',    'unit' => 'minutes'],
            ['name' => 'Jump Rope',        'category' => 'Cardio',    'unit' => 'minutes'],
            ['name' => 'Push Ups',         'category' => 'Strength',  'unit' => 'reps'],
            ['name' => 'Pull Ups',         'category' => 'Strength',  'unit' => 'reps'],
            ['name' => 'Squats',           'category' => 'Strength',  'unit' => 'reps'],
            ['name' => 'Plank',            'category' => 'Strength',  'unit' => 'minutes'],
            ['name' => 'Yoga',             'category' => 'Flexibility','unit' => 'minutes'],
            ['name' => 'Stretching',       'category' => 'Flexibility','unit' => 'minutes'],
            ['name' => 'Basketball',       'category' => 'Sports',    'unit' => 'minutes'],
            ['name' => 'Football',         'category' => 'Sports',    'unit' => 'minutes'],
        ];

        foreach ($types as $type) {
            DB::table('exercise_types')->insert([
                ...$type,
                'is_active'  => true,
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        }
    }
}
