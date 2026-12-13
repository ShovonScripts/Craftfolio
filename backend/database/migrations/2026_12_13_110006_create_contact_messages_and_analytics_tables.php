<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('contact_messages', function (Blueprint $table) {
            $table->id();
            $table->foreignId('portfolio_id')->constrained()->cascadeOnDelete();
            $table->string('name', 120);
            $table->string('email', 190);
            $table->string('subject', 200)->nullable();
            $table->text('message');
            $table->string('ip_hash', 64);
            $table->string('user_agent', 500)->nullable();
            $table->boolean('is_read')->default(false);
            $table->timestamps();
        });

        Schema::create('analytics_events', function (Blueprint $table) {
            $table->id();
            $table->foreignId('portfolio_id')->constrained()->cascadeOnDelete();
            $table->foreignId('project_id')->nullable()->constrained()->nullOnDelete();
            $table->string('type', 30);
            $table->string('visitor_hash', 64);
            $table->string('referrer', 500)->nullable();
            $table->char('country', 2)->nullable();
            $table->string('device', 20)->nullable();
            $table->timestamps();

            $table->index(['portfolio_id', 'type', 'created_at']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('analytics_events');
        Schema::dropIfExists('contact_messages');
    }
};
