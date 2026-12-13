<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('portfolios', function (Blueprint $table) {
            $table->id();
            $table->char('ulid', 26)->unique();
            $table->foreignId('user_id')->unique()->constrained()->cascadeOnDelete();
            $table->foreignId('niche_id')->constrained()->restrictOnDelete();
            $table->foreignId('theme_id')->constrained()->restrictOnDelete();
            $table->string('display_name', 120);
            $table->string('headline', 160)->nullable();
            $table->text('bio')->nullable();
            $table->unsignedBigInteger('avatar_media_id')->nullable();
            $table->string('location', 120)->nullable();
            $table->string('email_public', 190)->nullable();
            $table->string('phone_public', 40)->nullable();
            $table->string('availability', 20)->default('available');
            $table->string('showreel_url', 500)->nullable();
            $table->unsignedBigInteger('showreel_media_id')->nullable();
            $table->json('settings')->nullable();
            $table->json('seo')->nullable();
            $table->boolean('is_published')->default(false);
            $table->timestamp('published_at')->nullable();
            $table->timestamps();
            $table->softDeletes();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('portfolios');
    }
};
