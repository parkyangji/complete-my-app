<?php

namespace App\Services;

use App\Enums\GoalConditionType;
use App\Enums\RecordStatusType;
use App\Models\UserGoal;
use App\Models\UserGoalSet;
use Illuminate\Support\Facades\DB;

class GoalSetupService {
  public function __construct(
      private DailyRecordManager $DailyRecordManager
  ) {}

  public function register(int $user_id, array $fields) {
    DB::transaction(function () use ($user_id, $fields) {
        $this->DailyRecordManager->lock_user_for_record_write($user_id);
        // 오늘의 기록이 active 상태라면 reset 처리 (이미 성공 처리된 기록은 reset 처리하지 않음)
        $recordDate = $this->DailyRecordManager->get_current_record_period($user_id)['current_record_date'];
        $dailyRecord = $this->DailyRecordManager->get_daily_record($user_id, $recordDate, [RecordStatusType::ACTIVE->value]);
        $this->DailyRecordManager->reset_daily_records($dailyRecord);

        // 목표들 중 현재 true인 것들만 비활성화 후
        $this->get_all_user_goals_query($user_id)->update([
            'is_active' => false,
        ]);

        // 새 user_goal_sets 생성 후, 새 목표들을 그 set에 연결
        $userGoalSet = $this->DailyRecordManager->create_user_goal_set($user_id);

        // 추가 등록 
        foreach (GoalConditionType::cases() as $type) {
            $conditionType = $type->value;
            $goals = $fields[$conditionType] ?? [];

            foreach ($goals as $index => $goal) {
                UserGoal::create([
                    'user_id' => $user_id,
                    'user_goal_set_id' => $userGoalSet->id,
                    'condition_type' => $conditionType,
                    'goal_title' => $goal['content'],
                    'is_active' => true,
                ]);
            }
        }
    });
  }

  private function get_all_user_goals_query(int $user_id) {
    return UserGoal::where(['user_id' => $user_id, 'is_active' => true]);
  }

  /**
   * 사용자의 모든 목표값들
  */
  public function get_all_user_goals(int $user_id) {
    return $this->get_all_user_goals_query($user_id)->get();
  }

}
