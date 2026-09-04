<?php

use App\Enums\GoalConditionType;
use App\Enums\RecordStatusType;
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
        Schema::create('user_goal_sets', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();

            $table->timestamps();

            $table->index(['user_id', 'created_at']);
        });

        Schema::create('user_goals', function (Blueprint $table) {
            $table->id(); // DB 컬럼명: id
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->foreignId('user_goal_set_id')->constrained()->cascadeOnDelete();

            // $table->string('condition_type');
            $table->enum('condition_type', array_column(GoalConditionType::cases(), 'value'));
            $table->string('goal_title', 100);
            $table->boolean('is_active')->default(true);

            $table->timestamps();

            $table->index(['user_id', 'user_goal_set_id']);
            $table->index(['user_goal_set_id', 'condition_type']);
        });

        Schema::create('daily_records', function (Blueprint $table) {
            $table->id(); // DB 컬럼명: id
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->foreignId('user_goal_set_id')->constrained()->cascadeOnDelete();

            // $table->string('selected_condition')->nullable();
            $table->enum('selected_condition_type', array_column(GoalConditionType::cases(), 'value'));
            $table->boolean('is_success')->default(false);
            $table->string('memo', 255)->nullable();
            
            // FIXME : 26.04.11 마감 시간을 동적으로 하려면 insert시 record_date 일자 계산 및 scheduled_day_ends_at 필드 추가가 필요하다. 우선 하루 자정기준으로 작업한다
            $table->date('record_date')->default(DB::raw('(CURRENT_DATE)'));
            $table->enum('record_status', array_column(RecordStatusType::cases(), 'value'))->default(RecordStatusType::ACTIVE);
            $table->timestamp('ended_at')->nullable(); // reset 또는 closed된 실제 시각
            $table->timestamp('scheduled_day_ends_at')->nullable(); // 해당 record의 마감 예정 시각

            $table->timestamps();

            // 기록 일자와 기록 마감 예정 일자의 조합으로 인덱스 생성 (검색 최적화)
            $table->index(['record_status', 'scheduled_day_ends_at']);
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

            $table->unique(['daily_record_id', 'user_goal_id']); // 두 필드의 조합 중복 금지
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('daily_record_goals');
        Schema::dropIfExists('daily_records');
        Schema::dropIfExists('user_goals');
        Schema::dropIfExists('user_goal_sets');
    }
};
