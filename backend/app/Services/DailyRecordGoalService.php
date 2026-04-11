<?php

namespace App\Services;

use App\Enums\GoalConditionType;
use App\Enums\RecordStatusType;
use App\Models\DailyRecord;
use App\Models\DailyRecordGoal;
use App\Models\UserGoal;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

class DailyRecordGoalService {

  public function set_daily_condition(int $user_id, GoalConditionType $condition_type) {
    $result = DB::transaction(function () use ($user_id, $condition_type) {
        DailyRecord::create([
          'user_id' => $user_id,
          'selected_condition_type' => $condition_type,
        ]);
        $user_goals = $this->get_user_condition_goals($user_id, $condition_type);
        return $user_goals;
    });
    return $result;
  }

  public function set_daily_goal_record(int $user_id, string $record_date, GoalConditionType $condition_type, string $goal_title) {
    // 나의 컨디션의 리스트에서 일치하는 것을 찾아서 DailyRecordGoal에 복사해서 db 넣기
    $result = DB::transaction(function () use ($user_id, $record_date, $condition_type, $goal_title) {
      $findUserGoal = UserGoal::where([
        'user_id' => $user_id,
        'condition_type' => $condition_type,
        'goal_title' => $goal_title,
        'is_active' => true
      ])->first();
      $findDailyRecord = DailyRecord::where([
        'user_id' => $user_id,
        'selected_condition_type' => $condition_type,
        'record_date' => $record_date,
      ])->first();

      if ($findUserGoal && $findDailyRecord) {
        // DailyRecordGoal::create([
        //   'daily_record_id' => $findDailyRecord->id,
        //   'user_goal_id' => $findUserGoal->id,
        //   'condition_type_snapshot' => $findUserGoal->condition_type->value,
        //   'goal_title_snapshot' => $findUserGoal->goal_title
        // ]);

        /**
         * firstOrCreate : 먼저(first) 찾고 → 없으면(create) 생성 
         * firstOrNew : 객체만 생성하고 DB 저장은 안함
         * updateOrCreate : 있으면 update, 없으면 create
         */ 
        DailyRecordGoal::firstOrCreate( 
            [
                'daily_record_id' => $findDailyRecord->id,
                'user_goal_id' => $findUserGoal->id,
            ],
            [
                'condition_type_snapshot' => $findUserGoal->condition_type->value,
                'goal_title_snapshot' => $findUserGoal->goal_title,
            ]
        );
      }

      // FIXED : dailyRecordGoals 모두 마쳤다면 (UserGoal와 DailyRecordGoal 개수가 동일 할 때!) !!! -> DailyRecord에 is_success 값 변경 !!!
      $dailyRecordGoals = $this->get_daily_goals_record($findDailyRecord->id);
      $completedGoalCount = $dailyRecordGoals->count();
      $userGoalCount = $this->get_user_condition_goals($user_id, $condition_type)->count();
      $is_success = $userGoalCount > 0 && $userGoalCount === $completedGoalCount;
      if ($findDailyRecord && $is_success) {
          // created_at : insert 시 자동 , updated_at : update 시 자동
          $findDailyRecord->update(['is_success' => true, 'record_status' => RecordStatusType::CLOSED, 'ended_at' => now()]);
      }
      // return $dailyRecordGoals;
      return [
          'is_success' => $is_success,
          'daily_record_goals' => $dailyRecordGoals
      ];
    });
    return $result;
  }

  /**
   * 오늘 수행한 목표 값
   */
  private function get_daily_goals_record(int $daily_record_id) {
    $record = DailyRecordGoal::where([
      'daily_record_id' => $daily_record_id,
    ])->get();
    Log::debug("get_daily_goals_record - ", ['record', $record]);
    return $record;
  }

  /**
   * 사용자의 컨디션에 따른 목표값들
   */
  private function get_user_condition_goals(int $user_id, GoalConditionType $selected_condition_type)  {
    $userGoals = UserGoal::where([
      'user_id' => $user_id,
      'condition_type' => $selected_condition_type,
      'is_active' => true
    ])->get();
    return $userGoals;
  }

  public function get_daily_goals(int $user_id, string $record_date) {
    $result = DB::transaction(function () use ($user_id, $record_date) {
      $dailyRecord = DailyRecord::where([
          'user_id' => $user_id,
          'record_date' => $record_date,
      ])->latest('updated_at')->first();
      $selected_today_condition = $dailyRecord?->selected_condition_type;
      $is_success = $dailyRecord?->is_success;
      if (!$dailyRecord) {
          return [
              'selected_today_condition' => $selected_today_condition,
              'is_success' => $is_success,
              'daily_record_goals' => [],
              'user_goals' => [],
          ];
      }
      $daily_record_id = $dailyRecord->id;
      $dailyRecordGoals = $this->get_daily_goals_record($daily_record_id);
      // Log::debug("get_daily_goals - $user_id,  $record_date", ['get_daily_goals' => $dailyRecordGoals]);
      $userGoals = $this->get_user_condition_goals($user_id, $selected_today_condition);
      return [
          'selected_today_condition' => $selected_today_condition,
          'is_success' => $is_success,
          'daily_record_goals' => $dailyRecordGoals,
          'user_goals' => $userGoals,
      ];
    });
    return $result;
  }
}