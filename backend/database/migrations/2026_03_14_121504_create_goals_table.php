<?php

use App\Enums\GoalConditionType;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('user_goals', function (Blueprint $table) {
            $table->id(); // DB 컬럼명: id
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();

            // $table->string('condition_type');
            $table->enum('condition_type', array_column(GoalConditionType::cases(), 'value'));
            $table->string('goal_title', 100);
            $table->boolean('is_active')->default(true);

            $table->timestamps();
        });

        Schema::create('daily_records', function (Blueprint $table) {
            $table->id(); // DB 컬럼명: id
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();

            // $table->string('selected_condition')->nullable();
            $table->enum('selected_condition_type', array_column(GoalConditionType::cases(), 'value'));
            $table->boolean('is_success')->default(false);
            $table->string('memo', 255)->nullable();
            
            $table->date('record_date')->default(DB::raw('(CURRENT_DATE)'));;
            $table->timestamps();
        });

        Schema::create('daily_record_goals', function (Blueprint $table) {
            $table->id(); // DB 컬럼명: id
            // !!!!  외래키 (FK)	모델명(단수_snake) + _id	user_goal_id
            $table->foreignId('daily_record_id')->constrained()->cascadeOnDelete();
            $table->foreignId('user_goal_id')->nullable()->constrained()->nullOnDelete();

            $table->string('goal_title_snapshot', 100);
            // $table->string('condition_type_snapshot');
            $table->enum('condition_type_snapshot', array_column(GoalConditionType::cases(), 'value'));

            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('user_goal');
        Schema::dropIfExists('daily_records');
        Schema::dropIfExists('daily_record_goals');
    }
};
