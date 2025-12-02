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
        Schema::table('ban_users', function (Blueprint $table) {
            $table->renameColumn('tg_id', 'user_platform_id');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('ban_users', function (Blueprint $table) {
            $table->renameColumn('user_platform_id', 'tg_id');
        });
    }
};
