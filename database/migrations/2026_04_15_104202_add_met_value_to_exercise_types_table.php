<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up()
    {
        Schema::table('exercise_types', function (Blueprint $table) {
            $table->float('met_value')->default(4.0)->after('unit');
        });
    }

    public function down()
    {
        Schema::table('exercise_types', function (Blueprint $table) {
            $table->dropColumn('met_value');
        });
    }
};
