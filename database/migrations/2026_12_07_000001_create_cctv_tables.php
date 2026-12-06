<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('cameras', function (Blueprint $table) {
            $table->id();
            $table->string('slug')->unique();
            $table->string('code', 40);
            $table->string('name', 120);
            $table->string('location', 180)->default('');
            $table->text('source_url');
            $table->string('quality', 20)->default('1080p');
            $table->string('recording_mode', 80)->default('Rekam 24 jam');
            $table->boolean('motion_detection')->default(true);
            $table->boolean('night_vision')->default(false);
            $table->unsignedTinyInteger('motion_sensitivity')->default(70);
            $table->string('sd_card', 80)->default('Aktif (Cadangan Lokal)');
            $table->boolean('is_online')->default(true);
            $table->string('last_seen', 40)->default('Baru saja');
            $table->timestamps();
        });

        Schema::create('activity_logs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('camera_id')->nullable()->constrained('cameras')->nullOnDelete();
            $table->string('icon', 32)->default('note');
            $table->string('title', 255);
            $table->string('detail', 255)->default('');
            $table->string('camera_name', 120)->default('Semua');
            $table->string('type', 20)->default('catatan');
            $table->string('color', 160)->default('bg-[#15803D]/12 text-[#064E3B] dark:bg-[#15803D]/25 dark:text-emerald-300');
            $table->longText('snapshot_data')->nullable();
            $table->boolean('is_read')->default(false);
            $table->string('occurred_time', 10)->default('00:00');
            $table->timestamps();
        });

        Schema::create('system_settings', function (Blueprint $table) {
            $table->string('key', 80)->primary();
            $table->string('value', 255);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('system_settings');
        Schema::dropIfExists('activity_logs');
        Schema::dropIfExists('cameras');
    }
};
