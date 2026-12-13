<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('media_assets', function (Blueprint $table) {
            $table->id();
            $table->char('ulid', 26)->unique();
            $table->foreignId('portfolio_id')->constrained()->cascadeOnDelete();
            $table->string('kind', 20);
            $table->string('disk', 50)->default('public');
            $table->string('path', 500);
            $table->string('original_name', 255);
            $table->string('mime', 120);
            $table->unsignedBigInteger('size_bytes');
            $table->unsignedInteger('width')->nullable();
            $table->unsignedInteger('height')->nullable();
            $table->unsignedInteger('duration_sec')->nullable();
            $table->string('blurhash', 100)->nullable();
            $table->string('alt_text', 255)->nullable();
            $table->json('variants')->nullable();
            $table->string('status', 20)->default('pending');
            $table->json('meta')->nullable();
            $table->timestamps();
        });

        Schema::table('portfolios', function (Blueprint $table) {
            $table->foreign('avatar_media_id')
                ->references('id')
                ->on('media_assets')
                ->nullOnDelete();

            $table->foreign('showreel_media_id')
                ->references('id')
                ->on('media_assets')
                ->nullOnDelete();
        });
    }

    public function down(): void
    {
        Schema::table('portfolios', function (Blueprint $table) {
            $table->dropForeign(['avatar_media_id']);
            $table->dropForeign(['showreel_media_id']);
        });

        Schema::dropIfExists('media_assets');
    }
};
