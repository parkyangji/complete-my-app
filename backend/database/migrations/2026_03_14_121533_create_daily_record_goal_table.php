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
        Schema::create('daily_record_goal', function (Blueprint $table) {
            $table->id('daily_record_goal_id');
            // $table->foreignId('daily_record_id')->constrained()->cascadeOnDelete();
            // 라라벨의 constrained()는 아무 인자를 주지 않을 경우 -> daily_records(복수형)를 참조한다고 가정함.
            $table->foreignId('daily_record_id')->constrained('daily_record', 'daily_record_id')->cascadeOnDelete();
            $table->foreignId('goal_id')->nullable()->constrained('user_goals', 'goal_id')->nullOnDelete();

            $table->string('goal_title_snapshot', 100);
            // $table->string('condition_type_snapshot');
            $table->enum('condition_type_snapshot', array_column(GoalConditionType::cases(), 'value'));

            $table->boolean('is_condition_goal')->default(false);

            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('daily_record_goal');
    }
};
