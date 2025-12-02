<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

class CreateFailedJobsTable extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        Schema::create('failed_jobs', function (Blueprint $table) {
            $table->id(); // Уникальный идентификатор
            $table->string('uuid')->unique(); // Уникальный UUID задания
            $table->text('connection'); // Имя соединения с очередью
            $table->text('queue'); // Имя очереди
            $table->longText('payload'); // Данные задания
            $table->longText('exception'); // Исключение, вызвавшее сбой
            $table->timestamp('failed_at')->useCurrent(); // Время сбоя
        });
    }

    /**
     * Reverse the migrations.
     *
     * @return void
     */
    public function down()
    {
        Schema::dropIfExists('failed_jobs');
    }
}
