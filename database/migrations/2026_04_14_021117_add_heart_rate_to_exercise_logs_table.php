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
       Schema::table('exercise_logs', function (Blueprint $table) {
        $table->integer('heart_rate_bpm')->nullable()->after('notes');
        $table->integer('heart_rate_after_bpm')->nullable()->after('heart_rate_bpm');
    });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('exercise_logs', function (Blueprint $table) {
            //
        });
    }
};
