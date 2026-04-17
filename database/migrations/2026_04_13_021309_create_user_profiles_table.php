<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
       Schema::create('user_profiles', function (Blueprint $table) {
        $table->id();
        $table->foreignId('user_id')->constrained()->onDelete('cascade');
        // $table->integer('age')->nullable();
        $table->date('birthday')->nullable();
        $table->decimal('weight', 5, 2)->nullable();
        $table->decimal('height', 5, 2)->nullable();
        $table->enum('gender', ['male', 'female', 'other'])->nullable();
        $table->enum('fitness_goal', [
            'lose_weight',
            'build_muscle',
            'improve_endurance',
            'stay_active'
        ])->nullable();
        $table->timestamps();
    });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('user_profiles');
    }
};
