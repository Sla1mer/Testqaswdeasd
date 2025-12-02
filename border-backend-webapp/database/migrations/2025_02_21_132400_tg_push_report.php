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
        Schema::disableForeignKeyConstraints();

        Schema::create('tg_push_reports', function (Blueprint $table) {
            $table->id();
            $table->timestamps(); // Это создаст поля created_at и updated_at
            $table->text('message');
            $table->json('success_push')->default("{}");
            $table->json('failure_push')->default("{}");
            $table->text('campaign_name')->default("Рекламная кампания");
        });

        Schema::enableForeignKeyConstraints();
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('tg_push_reports');
    }
};
