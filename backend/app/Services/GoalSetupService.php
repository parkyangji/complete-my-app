<?php

namespace App\Services;

use App\Enums\GoalConditionType;
use App\Enums\RecordStatusType;
use App\Models\UserGoal;
use App\Support\Helper;
use Illuminate\Support\Facades\DB;

class GoalSetupService {
  public function __construct(
      private DailyRecordManager $DailyRecordManager
  ) {}

  public function register(int $user_id, array $fields) {
    DB::transaction(function () use ($user_id, $fields) {
        // daily_records 오늘 기록중인 데이터가 있다면 기록 상태를 변경해야한다.
        // DailyRecord::where(['user_id' => $user_id, 'record_date' => Helper::getNowDate()])->update([
        //     'record_status' => RecordStatusType::RESET, 
        //     'ended_at' => now()
        // ]);
        
        // 오늘의 기록이 active 상태라면 reset 처리 (이미 성공 처리된 기록은 reset 처리하지 않음)
        $dailyRecord = $this->DailyRecordManager->get_daily_record($user_id, Helper::getNowDate(), [RecordStatusType::ACTIVE->value]);
        $this->DailyRecordManager->reset_daily_records($dailyRecord);

        // 목표들 중 현재 true인 것들만 비활성화 후
        $this->get_all_user_goals_query($user_id)->update([
            'is_active' => false,
        ]);
        
        // 추가 등록 
        foreach (GoalConditionType::cases() as $type) {
            $conditionType = $type->value;
            $goals = $fields[$conditionType] ?? [];

            foreach ($goals as $index => $goal) {
                UserGoal::create([
                    'user_id' => $user_id,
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
