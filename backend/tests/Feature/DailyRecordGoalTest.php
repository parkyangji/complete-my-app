<?php

namespace Tests\Feature;

use App\Enums\GoalConditionType;
use App\Enums\RecordStatusType;
use App\Models\DailyRecord;
use App\Models\DailyRecordGoal;
use App\Models\User;
use App\Models\UserGoal;
use App\Services\DailyRecordGoalService;
use Carbon\CarbonImmutable;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Testing\Fluent\AssertableJson;
use Tests\TestCase;

class DailyRecordGoalTest extends TestCase
{
    use RefreshDatabase;

    public function test_goal_endpoints_require_authentication(): void
    {
        $this->postJson('/api/user_goals_store', [])->assertStatus(401);
        $this->postJson('/api/set_daily_condition', ['condition_type' => GoalConditionType::LOW->value])->assertStatus(401);
        $this->getJson('/api/get_daily_goals')->assertStatus(401);
        $this->getJson('/api/monthly_success_records?year=2026&month=4')->assertStatus(401);
        $this->postJson('/api/set_daily_goal_record', [
            'condition_type' => GoalConditionType::LOW->value,
            'goal_title' => '물 마시기',
        ])->assertStatus(401);
    }

    public function test_reselecting_condition_resets_previous_active_record_and_reads_latest_active_record(): void
    {
        $user = User::factory()->create();
        UserGoal::query()->create([
            'user_id' => $user->id,
            'condition_type' => GoalConditionType::LOW,
            'goal_title' => '물 마시기',
            'is_active' => true,
        ]);
        UserGoal::query()->create([
            'user_id' => $user->id,
            'condition_type' => GoalConditionType::MID,
            'goal_title' => '산책하기',
            'is_active' => true,
        ]);

        $service = app(DailyRecordGoalService::class);

        $service->set_daily_condition($user->id, GoalConditionType::LOW);

        $firstRecord = DailyRecord::query()->latest('id')->first();
        $this->assertNotNull($firstRecord);
        $this->assertEquals(RecordStatusType::ACTIVE, $firstRecord->record_status);

        $service->set_daily_condition($user->id, GoalConditionType::MID);

        $firstRecord->refresh();
        $secondRecord = DailyRecord::query()->latest('id')->first();

        $this->assertEquals(RecordStatusType::RESET, $firstRecord->record_status);
        $this->assertNotNull($firstRecord->ended_at);
        $this->assertNotNull($secondRecord);
        $this->assertEquals(RecordStatusType::ACTIVE, $secondRecord->record_status);
        $this->assertEquals(GoalConditionType::MID, $secondRecord->selected_condition_type);

        $summary = $service->get_daily_goals($user->id, now()->toDateString());

        $this->assertSame(GoalConditionType::MID, $summary['selected_today_condition']);
        $this->assertCount(1, $summary['user_goals']);
        $this->assertSame('산책하기', $summary['user_goals']->first()->goal_title);
    }

    public function test_set_daily_goal_record_requires_goal_title(): void
    {
        $user = User::factory()->create();
        $this->actingAs($user, 'web');

        $this->postJson('/api/set_daily_goal_record', [
            'condition_type' => GoalConditionType::LOW->value,
        ])
            ->assertStatus(422)
            ->assertJsonPath('data.errors.goal_title.0', 'The goal title field is required.');
    }

    public function test_user_has_recent_seven_daily_records_with_four_successes_and_three_failures(): void
    {
        $today = CarbonImmutable::today();
        $user = User::factory()->create();

        foreach (GoalConditionType::cases() as $conditionType) {
            foreach (range(1, 3) as $index) {
                UserGoal::query()->create([
                    'user_id' => $user->id,
                    'condition_type' => $conditionType,
                    'goal_title' => "{$conditionType->value} 목표 {$index}",
                    'is_active' => true,
                ]);
            }
        }

        $recentDailyRecordCases = [
            ['days_ago' => 6, 'condition_type' => GoalConditionType::LOW, 'is_success' => true],
            ['days_ago' => 5, 'condition_type' => GoalConditionType::MID, 'is_success' => true],
            ['days_ago' => 4, 'condition_type' => GoalConditionType::HIGH, 'is_success' => false],
            ['days_ago' => 3, 'condition_type' => GoalConditionType::LOW, 'is_success' => true],
            ['days_ago' => 2, 'condition_type' => GoalConditionType::MID, 'is_success' => false],
            ['days_ago' => 1, 'condition_type' => GoalConditionType::HIGH, 'is_success' => true],
            ['days_ago' => 0, 'condition_type' => GoalConditionType::LOW, 'is_success' => false],
        ];

        foreach ($recentDailyRecordCases as $case) {
            $recordDate = $today->subDays($case['days_ago']);
            $conditionType = $case['condition_type'];
            $isSuccess = $case['is_success'];

            $dailyRecord = DailyRecord::query()->create([
                'user_id' => $user->id,
                'selected_condition_type' => $conditionType,
                'is_success' => $isSuccess,
                'record_date' => $recordDate->toDateString(),
                'record_status' => RecordStatusType::CLOSED,
                'ended_at' => $recordDate->endOfDay(),
                'day_ends_at' => $recordDate->endOfDay(),
            ]);

            $userGoals = UserGoal::query()
                ->where('user_id', $user->id)
                ->where('condition_type', $conditionType)
                ->where('is_active', true)
                ->get();

            $recordedGoals = $isSuccess ? $userGoals : $userGoals->take(1);

            foreach ($recordedGoals as $userGoal) {
                DailyRecordGoal::query()->create([
                    'daily_record_id' => $dailyRecord->id,
                    'user_goal_id' => $userGoal->id,
                    'goal_title_snapshot' => $userGoal->goal_title,
                    'condition_type_snapshot' => $userGoal->condition_type,
                ]);
            }
        }

        $records = DailyRecord::query()
            ->with('dailyRecordGoals')
            ->where('user_id', $user->id)
            ->orderBy('record_date')
            ->get();

        $recordDates = $records
            ->pluck('record_date')
            ->map(fn ($recordDate) => $recordDate->toDateString())
            ->all();

        $this->assertCount(7, $records);
        $this->assertSame(
            collect(range(6, 0))
                ->map(fn ($daysAgo) => $today->subDays($daysAgo)->toDateString())
                ->all(),
            $recordDates
        );
        $this->assertSame(4, $records->where('is_success', true)->count());
        $this->assertSame(3, $records->where('is_success', false)->count());

        foreach ($records as $record) {
            $this->assertSame(
                $record->is_success ? 3 : 1,
                $record->dailyRecordGoals->count()
            );
        }
    }

    public function test_monthly_success_records_endpoint_returns_only_success_records_for_requested_month(): void
    {
        $user = User::factory()->create();
        $this->actingAs($user, 'web');

        $userGoal = UserGoal::query()->create([
            'user_id' => $user->id,
            'condition_type' => GoalConditionType::LOW,
            'goal_title' => '물 마시기',
            'is_active' => true,
        ]);

        $cases = [
            ['record_date' => '2026-04-02', 'is_success' => true],
            ['record_date' => '2026-04-03', 'is_success' => false],
            ['record_date' => '2026-05-02', 'is_success' => true],
        ];

        foreach ($cases as $case) {
            $dailyRecord = DailyRecord::query()->create([
                'user_id' => $user->id,
                'selected_condition_type' => GoalConditionType::LOW,
                'is_success' => $case['is_success'],
                'record_date' => $case['record_date'],
                'record_status' => RecordStatusType::CLOSED,
                'ended_at' => CarbonImmutable::parse($case['record_date'])->endOfDay(),
                'day_ends_at' => CarbonImmutable::parse($case['record_date'])->endOfDay(),
            ]);

            DailyRecordGoal::query()->create([
                'daily_record_id' => $dailyRecord->id,
                'user_goal_id' => $userGoal->id,
                'goal_title_snapshot' => $userGoal->goal_title,
                'condition_type_snapshot' => $userGoal->condition_type,
            ]);
        }

        $this->getJson('/api/monthly_success_records?year=2026&month=4')
            ->assertOk()
            ->assertJsonCount(1, 'data.content')
            ->assertJsonPath('data.content.0.is_success', true)
            ->assertJsonMissingPath('data.content.0.daily_record_goals')
            ->assertJson(fn (AssertableJson $json) =>
                $json->where(
                    'data.content.0.record_date',
                    fn (string $recordDate) => CarbonImmutable::parse($recordDate)
                        ->setTimezone(config('app.timezone'))
                        ->toDateString() === '2026-04-02'
                )->etc()
            );
    }
}
