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
        Schema::create('data_cache', function (Blueprint $table) {
            $table->bigIncrements('id');
            $table->integer('countCar')->nullable();
            $table->integer('carLastDay')->nullable();
            $table->string('timeFormatString')->nullable();
            $table->string('timeBusFormatString')->nullable();
            $table->string('timeAutoFormatString')->nullable();
            $table->string('timeUpdate')->nullable();
            $table->unsignedBigInteger('bordercrossing_id')->unsigned();
            $table->foreign('bordercrossing_id')->references('id')->on('bordercrossings');
            $table->timestamp('created_at');
            $table->timestamp('updated_at');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('data_cache');
    }
};
