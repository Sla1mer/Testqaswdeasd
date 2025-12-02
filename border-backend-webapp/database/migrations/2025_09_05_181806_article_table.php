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
        Schema::create('articles', function (Blueprint $table) {
            $table->bigIncrements('id');
            $table->bigInteger('type_article_id')->unsigned();
            $table->foreign('type_article_id')->references('id')->on('types_article');
            $table->json("content");
            $table->text("name");
            $table->unsignedBigInteger('bordercrossing_id')->unsigned()->nullable();
            $table->foreign('bordercrossing_id')->references('id')->on('bordercrossings');
            $table->bigInteger('direction_id')->unsigned()->nullable();
            $table->foreign('direction_id')->references('id')->on('directions');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('articles');
    }
};
