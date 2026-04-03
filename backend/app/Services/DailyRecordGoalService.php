<?php

namespace App\Services;

use App\Models\DailyRecord;
use App\Models\DailyRecordGoal;
use App\Models\User;
use App\Models\UserGoal;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

class DailyRecordGoalService {

  public function set_daily_condition(int $user_id, string $condition) {
    DailyRecord::create([
      'user_id' => $user_id,
      'selected_condition_type' => $condition,
    ]);
  }

  public function set_daily_goal_record($user_id, $record_date, $condition_type, $goal_title) {
    // 나의 컨디션의 리스트에서 일치하는 것을 찾아서 DailyRecordGoal에 복사해서 db 넣기
    $result = DB::transaction(function () use ($user_id, $record_date, $condition_type, $goal_title) {
      $findUserGoal = UserGoal::where([
        'user_id' => $user_id,
        'condition_type' => $condition_type,
        'goal_title' => $goal_title
      ])->first();
      $findDailyRecord = DailyRecord::where([
        'user_id' => $user_id,
        'selected_condition_type' => $condition_type,
        'record_date' => $record_date
      ])->first();

      if ($findUserGoal && $findDailyRecord) {
        DailyRecordGoal::create([
          'daily_record_id' => $findDailyRecord->id,
          'user_goal_id' => $findUserGoal->id,
          'condition_type_snapshot' => $findUserGoal->condition_type->value,
          'goal_title_snapshot' => $findUserGoal->goal_title
        ]);
      }

      $user_goals = $this->get_user_condition_goals($user_id, $condition_type);
      return $user_goals;
    });

    return $result;
  }

  /**
   * 오늘 선택된 컨디션 값, 오늘 수행한 목표 값
   */
  private function get_daily_goals_record(int $user_id, string $record_date) {
    $record = DailyRecord::where([
      'user_id' => $user_id,
      'record_date' => $record_date
    ])->first();
    return $record;
  }

  /**
   * 사용자의 컨디션에 따른 목표값들
   */
  private function get_user_condition_goals(int $user_id, string $selected_condition_type)  {
    $userGoals = UserGoal::where([
      'user_id' => $user_id,
      'condition_type' => $selected_condition_type
    ])->get();
    return $userGoals;
  }

  public function get_daily_goals(int $user_id, string $record_date) {
    $dailyRecord = $this->get_daily_goals_record($user_id, $record_date);
    Log::debug("get_daily_goals - $user_id,  $record_date", ['get_daily_goals' => $dailyRecord]);
    if (!$dailyRecord) {
        return [
            'has_today_condition' => false,
            'daily_record' => null,
            'user_goals' => null,
        ];
    }
    $userGoals = $this->get_user_condition_goals($user_id, $dailyRecord->selected_condition_type->value);
    return [
        'has_today_condition' => true,
        'daily_record' => $dailyRecord,
        'user_goals' => $userGoals,
    ];
  }
}