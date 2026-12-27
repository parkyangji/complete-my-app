<?php

namespace App\Services;

use App\Support\Helper;
use App\Enums\GoalConditionType;
use App\Enums\RecordStatusType;
use App\Exceptions\AppException;
use App\Models\DailyRecord;
use App\Models\DailyRecordGoal;
use Carbon\CarbonImmutable;
use Exception;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Validation\ValidationException;

class DailyRecordGoalService {
  public function __construct(
      private DailyRecordManager $DailyRecordManager
  ) {}

  /**
   * 오늘의 컨디션 설정
   * @param int $user_id
   * @param GoalConditionType $condition_type
   */
  public function set_daily_condition(int $user_id, GoalConditionType $condition_type, ?string $expected_date = null) {
    $result = DB::transaction(function () use ($user_id, $condition_type, $expected_date) {
        $this->DailyRecordManager->lock_user_for_record_write($user_id);
        $period = $this->DailyRecordManager->get_current_record_period($user_id);
        $today = $period['current_record_date'];
        $this->assert_expected_record_date($today, $expected_date);
        $completed = $this->DailyRecordManager->get_daily_record($user_id, $today, [RecordStatusType::CLOSED->value])->first();
        if ($completed?->is_success) {
          throw new AppException('이미 달성한 하루입니다. 다음 하루부터 새 목표를 시작해주세요.', 409);
        }
        // !! active 중인 기록이 없다는 가정하에 목표 설정이 가능함.
        // 이미 active인 기록이 있다면 reset 처리 후 새로 생성 (컨디션 선택 후 재선택 시 기존 기록은 초기화됨)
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
          'scheduled_day_ends_at' => $period['current_day_ends_at'],
          'ended_at' => null,
        ]);

        return [
          'selected_today_condition' => $dailyRecord->selected_condition_type,
          'is_success' => $dailyRecord->is_success,
          'record_status' => $dailyRecord->record_status,
          'record_date' => $dailyRecord->record_date->toDateString(),
          'current_record_date' => $period['current_record_date'],
          'current_day_ends_at' => CarbonImmutable::parse($period['current_day_ends_at']),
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
   * @param GoalConditionType $condition_type
   * @param string $goal_title
   * @param string|null $expected_date
   * @param int|null $expected_goal_id 
   */
  public function set_daily_goal_record(int $user_id, GoalConditionType $condition_type, string $goal_title, ?string $expected_date = null, ?int $expected_goal_id = null) {
    // 나의 컨디션의 리스트에서 일치하는 것을 찾아서 DailyRecordGoal에 복사해서 db 넣기
    $result = DB::transaction(function () use ($user_id, $condition_type, $goal_title, $expected_date, $expected_goal_id) {
      $this->DailyRecordManager->lock_user_for_record_write($user_id);
      $record_date = $this->DailyRecordManager->get_current_record_period($user_id)['current_record_date'];
      $this->assert_expected_record_date($record_date, $expected_date);

      // 유저의 목표값에서 해당 타겟
      $findUserGoal = $this->DailyRecordManager->find_goal($user_id, $condition_type, $goal_title, $expected_goal_id);

      // 목표를 기록했다면 반드시 active 상태의 오늘 기록이 존재해야 한다.
      $findDailyRecord = $this->DailyRecordManager->get_daily_record($user_id, $record_date, [RecordStatusType::ACTIVE->value])->first(); // DailyRecord|null

      if (!$findDailyRecord || $findDailyRecord->scheduled_day_ends_at?->lessThanOrEqualTo(Helper::getNowDateTime())) {
          throw new AppException('하루가 마감되었거나 진행 중인 기록이 없습니다. 오늘의 목표를 다시 확인해주세요.', 409);
      }
      if (!$findUserGoal || $findDailyRecord->selected_condition_type !== $condition_type) {
          throw new AppException('현재 진행 중인 목표가 아닙니다. 오늘의 목표를 다시 확인해주세요.', 409);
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
          $findDailyRecord->update(['is_success' => true, 'record_status' => RecordStatusType::CLOSED, 'ended_at' => Helper::getNowDateTime()]);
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

  private function assert_expected_record_date(string $actual, ?string $expected): void {
    if ($expected !== null && $actual !== $expected) {
      throw new AppException('기록일이 변경되었습니다. 위젯을 새로고침해주세요.', 409);
    }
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
   * 홈에서는 달력 날짜 대신 서버가 판단한 현재 하루를 조회한다.
   */
  public function get_current_daily_goals(int $user_id) {
    return DB::transaction(function () use ($user_id) {
      // 사용자 마감 시간과 기존 기록을 기준으로 현재 사용할 기록 날짜를 구함
      $period = $this->DailyRecordManager->get_current_record_period($user_id);
      // 그 날짜를 get_daily_goals()에 전달해 컨디션·목표·완료 내역·성공 여부·연속 기록을 가져옵니다.
      $summary = $this->get_daily_goals($user_id, $period['current_record_date'], true);
      $summary['current_record_date'] = $period['current_record_date'];
      $summary['current_day_ends_at'] = CarbonImmutable::parse($period['current_day_ends_at']);
      return $summary;
    });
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
              'record_date' => null,
              'current_record_date' => null,
              'current_day_ends_at' => null,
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
          'record_date' => $dailyRecord->record_date->toDateString(),
          'current_record_date' => null,
          'current_day_ends_at' => null,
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
