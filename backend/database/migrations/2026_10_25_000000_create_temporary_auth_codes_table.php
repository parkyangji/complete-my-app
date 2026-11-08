<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('temporary_auth_codes', function (Blueprint $table) {
            $table->id();
            $table->string('purpose', 50);
            $table->char('token_hash', 64);
            $table->string('client_type', 20)->nullable();
            $table->foreignId('user_id')->nullable()->constrained()->cascadeOnDelete();
            $table->json('metadata')->nullable();
            $table->timestamp('expires_at');
            $table->timestamp('consumed_at')->nullable();
            $table->timestamps();

            $table->unique(['purpose', 'token_hash']);
            $table->index(['purpose', 'expires_at']);
            $table->index(['purpose', 'consumed_at']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('temporary_auth_codes');
    }
};
