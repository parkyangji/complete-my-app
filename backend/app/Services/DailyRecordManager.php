<?php

namespace App\Services;

use App\Enums\GoalConditionType;
use App\Enums\RecordStatusType;
use App\Models\DailyRecord;
use App\Models\UserGoal;
use Illuminate\Support\Collection;

class DailyRecordManager
{
  /**
   * 오늘의 기록을 업데이트하기 위해 잠금을 걸어주는 메서드
   * 
   * lockForUpdate() 는 today record 상태 전이를 직렬화하려는 목적입니다. (“이 조회 결과 행들에 배타 락을 걸어라”)
   * 재선택 요청이 동시에 들어와도 기존 하루 기록 reset과 새 active record 생성이 한 번에 하나씩만 처리되도록 해서, 
   * 같은 날 유효 record가 중복 생성되는 race condition을 줄이기 위해 추가했습니다.
   */
  public function get_record_lock_for_update(int $user_id, string $today) {
    return DailyRecord::where('user_id', $user_id)
      ->where('record_status', RecordStatusType::ACTIVE->value)
      ->whereDate('record_date', $today)
      ->lockForUpdate() // lockForUpdate() 는 현재 트랜잭션이 끝날 때까지만 유지됩니다. 
      ->get();
  }

  /**
   * 오늘의 기록을 리셋하는 메서드 (목표 변경)
   */
  public function reset_daily_records(?Collection $todayRecords): void {
    $todayRecords
      ->each(function (DailyRecord $dailyRecord) {
        $dailyRecord->update([
          'record_status' => RecordStatusType::RESET->value,
          'ended_at' => now(),
          'is_success' => false,
        ]);
      });
  }

  /**
   * 오늘의 기록을 가져오는 메서드
   * 한 유저는 하루에 무조건 하나의 활성화된 기록만 존재해야 한다. (record_status = active)
   * 한 유저는 하루에 무조건 하나의 마감된 기록만 존재해야 한다. (record_status = closed)
   * 리셋은 여러개 존재할 수 있다. (record_status = reset)
   */
  public function get_daily_record(int $user_id, string $record_date, array $record_status) :Collection {
    return DailyRecord::where('user_id', $user_id)
      ->whereDate('record_date', $record_date)
      ->whereIn('record_status', $record_status)
      ->latest('id')
      ->get(); // get은 null 반환이 아니라 빈 Collection 반환
      // ->first(); // first는 그 안에 모델을 반환하거나 없으면 null 반환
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
