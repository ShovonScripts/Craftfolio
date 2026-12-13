<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('projects', function (Blueprint $table) {
            $table->id();
            $table->char('ulid', 26)->unique();
            $table->foreignId('portfolio_id')->constrained()->cascadeOnDelete();
            $table->foreignId('category_id')->nullable()->constrained()->nullOnDelete();
            $table->string('type', 20);
            $table->string('title', 160);
            $table->string('slug', 180);
            $table->string('summary', 300)->nullable();
            $table->longText('description')->nullable();
            $table->string('client_name', 120)->nullable();
            $table->string('role', 120)->nullable();
            $table->unsignedSmallInteger('year')->nullable();
            $table->json('tools')->nullable();
            $table->string('video_provider', 20)->nullable();
            $table->string('video_url', 500)->nullable();
            $table->foreignId('cover_media_id')->nullable()->constrained('media_assets')->nullOnDelete();
            $table->foreignId('preview_media_id')->nullable()->constrained('media_assets')->nullOnDelete();
            $table->boolean('is_featured')->default(false);
            $table->boolean('is_published')->default(false);
            $table->unsignedInteger('position')->default(0);
            $table->unsignedInteger('views_count')->default(0);
            $table->timestamps();
            $table->softDeletes();

            $table->unique(['portfolio_id', 'slug']);
            $table->index(['portfolio_id', 'is_published', 'position']);
        });

        Schema::create('project_media', function (Blueprint $table) {
            $table->id();
            $table->foreignId('project_id')->constrained()->cascadeOnDelete();
            $table->foreignId('media_asset_id')->constrained()->cascadeOnDelete();
            $table->unsignedInteger('position')->default(0);
            $table->string('caption', 300)->nullable();
            $table->timestamps();
        });

        Schema::create('before_after_pairs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('project_id')->constrained()->cascadeOnDelete();
            $table->foreignId('before_media_id')->constrained('media_assets')->cascadeOnDelete();
            $table->foreignId('after_media_id')->constrained('media_assets')->cascadeOnDelete();
            $table->string('label_before', 60)->default('Before');
            $table->string('label_after', 60)->default('After');
            $table->unsignedInteger('position')->default(0);
            $table->timestamps();
        });

        Schema::create('tags', function (Blueprint $table) {
            $table->id();
            $table->foreignId('portfolio_id')->constrained()->cascadeOnDelete();
            $table->string('name', 80);
            $table->string('slug', 100);
            $table->timestamps();

            $table->unique(['portfolio_id', 'slug']);
        });

        Schema::create('project_tag', function (Blueprint $table) {
            $table->foreignId('project_id')->constrained()->cascadeOnDelete();
            $table->foreignId('tag_id')->constrained()->cascadeOnDelete();
            $table->primary(['project_id', 'tag_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('project_tag');
        Schema::dropIfExists('tags');
        Schema::dropIfExists('before_after_pairs');
        Schema::dropIfExists('project_media');
        Schema::dropIfExists('projects');
    }
};
