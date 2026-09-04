<?php

namespace App\Services;

use App\Enums\GoalConditionType;
use App\Enums\RecordStatusType;
use App\Exceptions\AppException;
use App\Models\DailyRecord;
use App\Models\DailyRecordGoal;
use App\Support\Helper;
use Carbon\CarbonImmutable;
use Exception;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Validation\ValidationException;
use RuntimeException;

class DailyRecordGoalService {
  public function __construct(
      private DailyRecordManager $DailyRecordManager
  ) {}

  /**
   * 오늘의 컨디션 설정
   * @param int $user_id
   * @param GoalConditionType $condition_type
   */
  public function set_daily_condition(int $user_id, GoalConditionType $condition_type) {
    $result = DB::transaction(function () use ($user_id, $condition_type) {
        $today = Helper::getNowDate();
        // !! active 중인 기록이 없다는 가정하에 목표 설정이 가능함.
        // 이미 active인 기록이 있다면 reset 처리 후 새로 생성
        $todayRecords = $this->DailyRecordManager->get_record_lock_for_update($user_id, $today);
        $this->DailyRecordManager->reset_daily_records($todayRecords);

        // 현재 유저의 active 목표들
        $user_goals = $this->DailyRecordManager->get_user_condition_goals($user_id, $condition_type);
        if ($user_goals->isEmpty()) { // 목표값이 없으면 에러 반환 (최초 목표 설정 필요함)
          throw new AppException('현재 설정된 목표값이 없습니다. 먼저 목표값을 설정해주세요.');
        }

        // user_goal_set_id가 존재하는 모델에서 user_goal_set_id가 한 세트를 의미하는 지 확인한다. 둘 이상이면 서버 데이터 이상이다.
        $user_goal_set_id = $this->DailyRecordManager->pluck_user_goal_set_id($user_goals);

        $dailyRecord = DailyRecord::create([
          'user_id' => $user_id,
          'user_goal_set_id' => $user_goal_set_id,
          'selected_condition_type' => $condition_type->value,
          'record_date' => $today,
          'record_status' => RecordStatusType::ACTIVE->value,
          'is_success' => false,
          'scheduled_day_ends_at' => Helper::getDailyRecordScheduledDayEndsAt($user_id, $today),
          'ended_at' => null,
        ]);
        
        return [
          'selected_today_condition' => $dailyRecord->selected_condition_type,
          'is_success' => $dailyRecord->is_success,
          'record_status' => $dailyRecord->record_status,
          'scheduled_day_ends_at' => $dailyRecord->scheduled_day_ends_at,
          'daily_record_goals' => [],
          'user_goals' => $user_goals,
          'streak_count' => null
        ];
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

      // 유저의 목표값에서 해당 타겟
      $findUserGoal = $this->DailyRecordManager->find_goal($user_id, $condition_type, $goal_title);

      // 목표를 기록했다면 반드시 active 상태의 오늘 기록이 존재해야 한다.
      $findDailyRecord = $this->DailyRecordManager->get_daily_record($user_id, $record_date, [RecordStatusType::ACTIVE->value])->first(); // DailyRecord|null

      // 이 메서드가 호출되는 시점에는 반드시 active DailyRecord가 있어야 한다. 없으면 앞선 서비스 로직/DB 상태가 깨진 것이다. => 확실한 서버 오류임.
      if (!$findDailyRecord || !$findUserGoal) {
          throw new RuntimeException('Invariant violation: active daily record must exist before recording a daily goal.');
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
      $userGoalCount =  $this->DailyRecordManager->get_daily_record_user_goals($user_id, $condition_type, $findDailyRecord->user_goal_set_id)->count();
      $is_success = $userGoalCount > 0 && $userGoalCount === $completedGoalCount;
      if ($findDailyRecord && $is_success) {
          // created_at : insert 시 자동 , updated_at : update 시 자동
          $findDailyRecord->update(['is_success' => true, 'record_status' => RecordStatusType::CLOSED, 'ended_at' => now()]);
          $findDailyRecord->refresh();
      }

      $streak_count = $is_success
        ? $this->DailyRecordManager->get_streak_count($user_id, $record_date)
        : null;

      // return $dailyRecordGoals;
      return [
          'is_success' => $is_success,
          'record_status' => $findDailyRecord->record_status,
          'daily_record_goals' => $dailyRecordGoals,
          'streak_count' => $streak_count,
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
   * record_date에 선택한 컨디션, 성공여부, 오늘 수행한 목표값들, 오늘 컨디션에 따른 목표값들
   */
  public function get_daily_goals(int $user_id, string $record_date, bool $include_streak = false) {
    $result = DB::transaction(function () use ($user_id, $record_date, $include_streak) {  
      // record_date의 기록
      $dailyRecord = $this->DailyRecordManager->get_daily_record($user_id, $record_date, [RecordStatusType::ACTIVE->value, RecordStatusType::CLOSED->value])->first(); // DailyRecord|null
      $selected_today_condition = $dailyRecord?->selected_condition_type;
      $record_status = $dailyRecord?->record_status;
      $is_success = $dailyRecord?->is_success ?? false;
      $streak_count = $include_streak
        ? $this->DailyRecordManager->get_streak_count($user_id, $record_date)
        : null;

      if (!$dailyRecord) {
          return [
              'selected_today_condition' => $selected_today_condition,
              'is_success' => $is_success,
              'record_status' => $record_status,
              'scheduled_day_ends_at' => null,
              'daily_record_goals' => [],
              'user_goals' => [],
              'streak_count' => $streak_count
          ];
      }

      // record_date 수행한 목표값들
      $daily_record_id = $dailyRecord->id;
      $dailyRecordGoals = $this->get_daily_goals_record($daily_record_id);
      // Log::debug("get_daily_goals - $user_id,  $record_date", ['get_daily_goals' => $dailyRecordGoals]);

      // 해당 컨디션에 목표값들
      // $userGoals = $this->DailyRecordManager->get_user_condition_goals($user_id, $selected_today_condition);
      // record_date에 목표값들
      $userGoals = $this->DailyRecordManager->get_daily_record_user_goals($user_id, $selected_today_condition, $dailyRecord->user_goal_set_id);

      return [
          'selected_today_condition' => $selected_today_condition,
          'is_success' => $is_success,
          'record_status' => $record_status,
          'scheduled_day_ends_at' => $dailyRecord->scheduled_day_ends_at,
          'daily_record_goals' => $dailyRecordGoals,
          'user_goals' => $userGoals,
          'streak_count' => $streak_count
      ];
    });
    return $result;
  }

  /**
   * 월간 성공 기록을 가져오는 메서드
   */
  public function get_monthly_records(int $user_id, int $year, int $month) {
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
