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
        Schema::create('exercise_logs', function (Blueprint $table) {
        $table->id();
        $table->foreignId('user_id')->constrained()->onDelete('cascade');
        // $table->enum('type', ['walking', 'running', 'cycling', 'swimming', 'gym', 'other']);
          $table->string('type');
        $table->date('exercise_date');
        $table->time('start_time');
        $table->time('end_time');
        $table->integer('duration_minutes');        // auto-calculated
        $table->decimal('distance', 8, 2)->nullable();
        $table->integer('steps')->nullable();
        $table->integer('calories_burned');         // auto-calculated
        $table->text('notes')->nullable();
        $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('exercise_logs');
    }
};
