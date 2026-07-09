<?php

namespace App\Services;

use App\Enums\GoalConditionType;
use App\Enums\RecordStatusType;
use App\Models\DailyRecord;
use App\Models\DailyRecordGoal;
use App\Support\Helper;
use Carbon\CarbonImmutable;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Validation\ValidationException;

class DailyRecordGoalService {
  public function __construct(
      // 멤버 변수 선언 + 생성자 주입 + 값 할당을 동시에 처리
      private GoalSetupService $GoalSetupService
  ) {}

  /**
   * 오늘의 컨디션 설정
   * @param int $user_id
   * @param GoalConditionType $condition_type
   */
  public function set_daily_condition(int $user_id, GoalConditionType $condition_type) {
    $result = DB::transaction(function () use ($user_id, $condition_type) {
        $today = Helper::getNowDate();
        $todayRecords = $this->get_today_records_for_update($user_id, $today);

        $this->reset_daily_records($todayRecords);

        DailyRecord::create([
          'user_id' => $user_id,
          'selected_condition_type' => $condition_type->value,
          'record_date' => $today,
          'record_status' => RecordStatusType::ACTIVE->value,
          'is_success' => false,
          'ended_at' => null,
        ]);
        $user_goals = $this->GoalSetupService->get_user_condition_goals($user_id, $condition_type);
        return $user_goals;
    });
    return $result;
  }

  /**
   * 오늘 수행한 목표 기록
   * @param int $user_id
   * @param string $record_date
   * @param GoalConditionType $condition_type
   * @param string $goal_title
   */
  public function set_daily_goal_record(int $user_id, string $record_date, GoalConditionType $condition_type, string $goal_title) {
    // 나의 컨디션의 리스트에서 일치하는 것을 찾아서 DailyRecordGoal에 복사해서 db 넣기
    $result = DB::transaction(function () use ($user_id, $record_date, $condition_type, $goal_title) {
      $findUserGoal = $this->GoalSetupService->find_user_condition_goal($user_id, $condition_type, $goal_title);
      $findDailyRecord = $this->get_active_daily_record($user_id, $record_date, $condition_type);

      if (!$findUserGoal) {
        throw ValidationException::withMessages([
          'set_daily_goal_record' => ['선택한 목표를 찾을 수 없습니다.'],
        ]);
      }

      if (!$findDailyRecord) {
        throw ValidationException::withMessages([
          'set_daily_goal_record' => ['오늘 진행 중인 컨디션 기록이 없습니다.'],
        ]);
      }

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

      // FIXED : dailyRecordGoals 모두 마쳤다면 (UserGoal와 DailyRecordGoal 개수가 동일 할 때!) !!! -> DailyRecord에 is_success 값 변경 !!!
      $dailyRecordGoals = $this->get_daily_goals_record($findDailyRecord->id);
      $completedGoalCount = $dailyRecordGoals->count();
      $userGoalCount =  $this->GoalSetupService->get_user_condition_goals($user_id, $condition_type)->count();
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
   * 오늘의 기록을 업데이트하기 위해 잠금을 걸어주는 메서드
   * 
   * lockForUpdate() 는 today record 상태 전이를 직렬화하려는 목적입니다. (“이 조회 결과 행들에 배타 락을 걸어라”)
   * 재선택 요청이 동시에 들어와도 기존 하루 기록 reset과 새 active record 생성이 한 번에 하나씩만 처리되도록 해서, 
   * 같은 날 유효 record가 중복 생성되는 race condition을 줄이기 위해 추가했습니다.
   */
  private function get_today_records_for_update(int $user_id, string $record_date) {
    return DailyRecord::where('user_id', $user_id)
      ->whereDate('record_date', $record_date)
      ->lockForUpdate() // lockForUpdate() 는 현재 트랜잭션이 끝날 때까지만 유지됩니다. 
      ->get();
  }

  /**
   * 오늘의 기록을 리셋하는 메서드
   */
  private function reset_daily_records(Collection $todayRecords): void {
    $todayRecords
      ->whereIn('record_status', [RecordStatusType::ACTIVE, RecordStatusType::CLOSED])
      ->each(function (DailyRecord $dailyRecord) {
        $dailyRecord->update([
          'record_status' => RecordStatusType::RESET->value,
          'ended_at' => now(),
          'is_success' => false,
        ]);
      });
  }

  /**
   * 오늘의 활성화된 기록을 가져오는 메서드
   */
  private function get_active_daily_record(int $user_id, string $record_date, GoalConditionType $condition_type): ?DailyRecord {
    return DailyRecord::where('user_id', $user_id)
      ->whereDate('record_date', $record_date)
      ->where('selected_condition_type', $condition_type->value)
      ->where('record_status', RecordStatusType::ACTIVE->value)
      ->latest('id')
      ->first();
  }

  /**
   * 오늘의 기록을 가져오는 메서드
   */
  private function get_daily_record(int $user_id, string $record_date): ?DailyRecord {
    return DailyRecord::where('user_id', $user_id)
      ->whereDate('record_date', $record_date)
      ->whereIn('record_status', [RecordStatusType::ACTIVE->value, RecordStatusType::CLOSED->value])
      ->latest('id')
      ->first();
  }

  /**
   * 오늘 선택한 컨디션, 성공여부, 오늘 수행한 목표값들, 오늘 컨디션에 따른 목표값들
   */
  public function get_daily_goals(int $user_id, string $record_date) {
    $result = DB::transaction(function () use ($user_id, $record_date) {
      $dailyRecord = $this->get_daily_record($user_id, $record_date);
      $selected_today_condition = $dailyRecord?->selected_condition_type;
      $is_success = $dailyRecord?->is_success ?? false;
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
      $userGoals = $this->GoalSetupService->get_user_condition_goals($user_id, $selected_today_condition);
      return [
          'selected_today_condition' => $selected_today_condition,
          'is_success' => $is_success,
          'daily_record_goals' => $dailyRecordGoals,
          'user_goals' => $userGoals,
      ];
    });
    return $result;
  }

  /**
   * 월간 성공 기록을 가져오는 메서드
   */
  public function get_monthly_success_records(int $user_id, int $year, int $month) {
    $startDate = CarbonImmutable::create($year, $month, 1)->startOfMonth();
    $endDate = $startDate->endOfMonth();

    return DailyRecord::query()
      ->where('user_id', $user_id)
      ->where('is_success', true)
      ->where('record_status', RecordStatusType::CLOSED->value)
      ->whereBetween('record_date', [$startDate->toDateString(), $endDate->toDateString()])
      ->orderBy('record_date')
      ->get();
  }
}
