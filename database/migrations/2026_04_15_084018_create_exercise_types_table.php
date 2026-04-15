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
         Schema::create('exercise_types', function (Blueprint $table) {
        $table->id();
        $table->string('name');              // e.g. "Running"
        $table->string('category');          // e.g. "Cardio", "Strength"
        $table->string('unit')->default('minutes'); // e.g. "minutes", "steps", "km"
        $table->boolean('is_active')->default(true); // admin can disable types
        $table->timestamps();
    });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('exercise_types');
    }
};
