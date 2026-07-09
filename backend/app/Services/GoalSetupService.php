<?php

namespace App\Services;

use App\Enums\GoalConditionType;
use App\Enums\RecordStatusType;
use App\Models\DailyRecord;
use App\Models\UserGoal;
use App\Support\Helper;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Facades\DB;

class GoalSetupService {

  public function register(int $user_id, array $fields) {
    DB::transaction(function () use ($user_id, $fields) {
        // daily_records 오늘 기록중인 데이터가 있다면 기록 상태를 변경해야한다.
        DailyRecord::where(['user_id' => $user_id, 'record_date' => Helper::getNowDate()])->update([
            'record_status' => RecordStatusType::RESET,
            'ended_at' => now()
        ]);
        // 현재 true인 것들만 비활성화 후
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

  private function get_all_user_goals_query(int $user_id) : Builder {
    return UserGoal::where(['user_id' => $user_id, 'is_active' => true]);
  }

  /**
   * 사용자의 모든 목표값들
  */
  public function get_all_user_goals(int $user_id) {
    return $this->get_all_user_goals_query($user_id)->get();
  }

  /**
   * 사용자의 컨디션에 따른 목표값들
   */
  public function get_user_condition_goals(int $user_id, GoalConditionType $selected_condition_type)  {
    return UserGoal::where([
      'user_id' => $user_id,
      'condition_type' => $selected_condition_type->value,
      'is_active' => true
    ])->get();
  }

  /**
   * 사용자의 컨디션에 따른 목표값들 중 특정 목표값 찾기
   */
  public function find_user_condition_goal(int $user_id, GoalConditionType $condition_type, string $goal_title) {
    return UserGoal::where([
        'user_id' => $user_id,
        'condition_type' => $condition_type->value,
        'goal_title' => $goal_title,
        'is_active' => true
    ])->first();
  }
}