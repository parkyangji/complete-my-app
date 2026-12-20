<?php

namespace App\Services;

use App\Enums\GoalConditionType;
use App\Enums\RecordStatusType;
use App\Exceptions\AppException;
use App\Models\DailyRecord;
use App\Models\UserGoal;
use Carbon\CarbonImmutable;
use Illuminate\Support\Facades\DB;

class WidgetService
{
    public function __construct(
        private DailyRecordManager $records,
        private DailyRecordGoalService $goals,
    ) {}

    public function snapshot(int $userId): array
    {
        return DB::transaction(fn () => $this->read($userId));
    }

    public function selectCondition(int $userId, string $date, int $goalSetId, GoalConditionType $condition): array
    {
        return DB::transaction(function () use ($userId, $date, $goalSetId, $condition) {
            $this->records->lock_user_for_record_write($userId);
            $snapshot = $this->read($userId);
            if ($snapshot['record_date'] !== $date || $snapshot['goal_set_id'] !== $goalSetId) {
                $this->stale();
            }

            if ($snapshot['record_id'] !== null) {
                if ($snapshot['condition'] === $condition->value) {
                    return $snapshot;
                }
                $this->stale();
            }

            $this->goals->set_daily_condition($userId, $condition, $date);

            return $this->read($userId);
        });
    }

    public function completeGoal(int $userId, string $date, int $recordId, int $goalId): array
    {
        return DB::transaction(function () use ($userId, $date, $recordId, $goalId) {
            $this->records->lock_user_for_record_write($userId);
            $snapshot = $this->read($userId);
            if ($snapshot['record_date'] !== $date || $snapshot['record_id'] !== $recordId) {
                $this->stale();
            }

            foreach ($snapshot['goals'] as $goal) {
                if ($goal['id'] !== $goalId) {
                    continue;
                }
                if ($goal['completed']) {
                    return $snapshot;
                }
                if ($snapshot['status'] !== RecordStatusType::ACTIVE->value) {
                    $this->stale();
                }
                $this->goals->set_daily_goal_record(
                    $userId, GoalConditionType::from($snapshot['condition']), $goal['title'], $date, $goalId,
                );

                return $this->read($userId);
            }

            $this->stale();
        });
    }

    private function read(int $userId): array
    {
        $period = $this->records->get_current_record_period($userId);
        $date = $period['current_record_date'];
        $record = $this->records->get_daily_record(
            $userId, $date, [RecordStatusType::ACTIVE->value, RecordStatusType::CLOSED->value],
        )->first();

        return [
            'record_date' => $date,
            'deadline_at' => CarbonImmutable::parse($period['current_day_ends_at'])->toIso8601String(),
            'record_id' => $record?->id,
            'goal_set_id' => $record?->user_goal_set_id ?? UserGoal::where('user_id', $userId)
                ->where('is_active', true)->value('user_goal_set_id'),
            'condition' => $record?->selected_condition_type->value,
            'status' => $record?->record_status->value,
            'goals' => $record ? $this->checklist($record) : [],
        ];
    }

    private function checklist(DailyRecord $record): array
    {
        $completed = $record->dailyRecordGoals()->pluck('user_goal_id')->flip();
        return $this->records->get_daily_record_user_goals(
            $record->user_id, $record->selected_condition_type, $record->user_goal_set_id,
        )->sortBy('id')->map(fn (UserGoal $goal) => [
            'id' => $goal->id,
            'title' => $goal->goal_title,
            'completed' => $completed->has($goal->id),
        ])->values()->all();
    }

    private function stale(): never
    {
        throw new AppException('기록 또는 목표가 변경되었습니다. 위젯을 새로고침해주세요.', 409);
    }
}
