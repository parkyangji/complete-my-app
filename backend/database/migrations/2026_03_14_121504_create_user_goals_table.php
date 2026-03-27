<?php

use App\Enums\GoalConditionType;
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
        Schema::create('user_goals', function (Blueprint $table) {
            $table->id('goal_id');
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();

            // $table->string('condition_type');
            $table->enum('condition_type', array_column(GoalConditionType::cases(), 'value'));
            $table->string('goal_title', 100);
            $table->boolean('is_active')->default(true);

            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('user_goal');
    }
};
