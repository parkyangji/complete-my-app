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
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\DB;
use Tests\TestCase;

class DailyRecordGoalTest extends TestCase
{
    use RefreshDatabase;

    public function test_goal_endpoints_require_authentication(): void
    {
        $this->postJson('/api/user_goals_store', [])->assertStatus(401);
        $this->postJson('/api/set_daily_condition', ['condition_type' => GoalConditionType::LOW->value])->assertStatus(401);
        $this->postJson('/api/get_daily_goals', ['record_date' => now()->toDateString()])->assertStatus(401);
        $this->postJson('/api/get_monthly_records', ['year' => 2026, 'month' => 4])->assertStatus(401);
        $this->postJson('/api/set_daily_goal_record', [
            'condition_type' => GoalConditionType::LOW->value,
            'goal_title' => '물 마시기',
        ])->assertStatus(401);
    }

    public function test_close_expired_daily_records_command_closes_only_expired_active_records(): void
    {
        $user = User::factory()->create();
        $goalSetId = $this->createUserGoalSet($user);
        $expiredEndAt = now()->subMinute();
        $futureEndAt = now()->addMinute();

        $expiredRecord = DailyRecord::query()->create([
            'user_id' => $user->id,
            'user_goal_set_id' => $goalSetId,
            'selected_condition_type' => GoalConditionType::LOW,
            'is_success' => false,
            'record_date' => now()->toDateString(),
            'record_status' => RecordStatusType::ACTIVE,
            'scheduled_day_ends_at' => $expiredEndAt,
        ]);

        $futureRecord = DailyRecord::query()->create([
            'user_id' => $user->id,
            'user_goal_set_id' => $goalSetId,
            'selected_condition_type' => GoalConditionType::MID,
            'is_success' => false,
            'record_date' => now()->toDateString(),
            'record_status' => RecordStatusType::ACTIVE,
            'scheduled_day_ends_at' => $futureEndAt,
        ]);

        $executedAt = now();
        Artisan::call('daily-records:close-expired');

        $expiredRecord->refresh();
        $futureRecord->refresh();

        $this->assertEquals(RecordStatusType::CLOSED, $expiredRecord->record_status);
        $this->assertGreaterThanOrEqual($executedAt->timestamp, $expiredRecord->ended_at->timestamp);
        $this->assertLessThanOrEqual(now()->timestamp, $expiredRecord->ended_at->timestamp);
        $this->assertFalse($expiredRecord->is_success);

        $this->assertEquals(RecordStatusType::ACTIVE, $futureRecord->record_status);
        $this->assertNull($futureRecord->ended_at);
    }

    public function test_close_expired_daily_records_command_does_not_touch_non_active_records(): void
    {
        $user = User::factory()->create();
        $goalSetId = $this->createUserGoalSet($user);
        $scheduledEndAt = now()->subMinute();
        $alreadyClosedEndAt = now()->subHour();
        $resetEndAt = now()->subHours(2);

        $closedRecord = DailyRecord::query()->create([
            'user_id' => $user->id,
            'user_goal_set_id' => $goalSetId,
            'selected_condition_type' => GoalConditionType::LOW,
            'is_success' => true,
            'record_date' => now()->toDateString(),
            'record_status' => RecordStatusType::CLOSED,
            'scheduled_day_ends_at' => $scheduledEndAt,
            'ended_at' => $alreadyClosedEndAt,
        ]);

        $resetRecord = DailyRecord::query()->create([
            'user_id' => $user->id,
            'user_goal_set_id' => $goalSetId,
            'selected_condition_type' => GoalConditionType::MID,
            'is_success' => false,
            'record_date' => now()->toDateString(),
            'record_status' => RecordStatusType::RESET,
            'scheduled_day_ends_at' => $scheduledEndAt,
            'ended_at' => $resetEndAt,
        ]);

        Artisan::call('daily-records:close-expired');

        $closedRecord->refresh();
        $resetRecord->refresh();

        $this->assertEquals(RecordStatusType::CLOSED, $closedRecord->record_status);
        $this->assertEquals($alreadyClosedEndAt->toDateTimeString(), $closedRecord->ended_at->toDateTimeString());
        $this->assertTrue($closedRecord->is_success);

        $this->assertEquals(RecordStatusType::RESET, $resetRecord->record_status);
        $this->assertEquals($resetEndAt->toDateTimeString(), $resetRecord->ended_at->toDateTimeString());
    }

    public function test_close_expired_daily_records_command_can_record_scheduled_end_time(): void
    {
        $user = User::factory()->create();
        $goalSetId = $this->createUserGoalSet($user);
        $scheduledEndAt = now()->subMinute();

        $expiredRecord = DailyRecord::query()->create([
            'user_id' => $user->id,
            'user_goal_set_id' => $goalSetId,
            'selected_condition_type' => GoalConditionType::LOW,
            'is_success' => false,
            'record_date' => now()->toDateString(),
            'record_status' => RecordStatusType::ACTIVE,
            'scheduled_day_ends_at' => $scheduledEndAt,
        ]);

        Artisan::call('daily-records:close-expired', [
            '--use-scheduled-ended-at' => true,
        ]);

        $expiredRecord->refresh();

        $this->assertEquals(RecordStatusType::CLOSED, $expiredRecord->record_status);
        $this->assertEquals($scheduledEndAt->toDateTimeString(), $expiredRecord->ended_at->toDateTimeString());
    }

    public function test_reselecting_condition_resets_previous_active_record_and_reads_latest_active_record(): void
    {
        $user = User::factory()->create();
        $goalSetId = $this->createUserGoalSet($user);
        UserGoal::query()->create([
            'user_id' => $user->id,
            'user_goal_set_id' => $goalSetId,
            'condition_type' => GoalConditionType::LOW,
            'goal_title' => '물 마시기',
            'is_active' => true,
        ]);
        UserGoal::query()->create([
            'user_id' => $user->id,
            'user_goal_set_id' => $goalSetId,
            'condition_type' => GoalConditionType::MID,
            'goal_title' => '산책하기',
            'is_active' => true,
        ]);

        $service = app(DailyRecordGoalService::class);

        $service->set_daily_condition($user->id, GoalConditionType::LOW);

        $firstRecord = DailyRecord::query()->latest('id')->first();
        $this->assertNotNull($firstRecord);
        $this->assertEquals(RecordStatusType::ACTIVE, $firstRecord->record_status);
        $this->assertSame($goalSetId, $firstRecord->user_goal_set_id);

        $service->set_daily_condition($user->id, GoalConditionType::MID);

        $firstRecord->refresh();
        $secondRecord = DailyRecord::query()->latest('id')->first();

        $this->assertEquals(RecordStatusType::RESET, $firstRecord->record_status);
        $this->assertNotNull($firstRecord->ended_at);
        $this->assertNotNull($secondRecord);
        $this->assertEquals(RecordStatusType::ACTIVE, $secondRecord->record_status);
        $this->assertEquals(GoalConditionType::MID, $secondRecord->selected_condition_type);
        $this->assertSame($goalSetId, $secondRecord->user_goal_set_id);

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

    public function test_get_daily_goals_requires_record_date(): void
    {
        $user = User::factory()->create();
        $this->actingAs($user, 'web');

        $this->postJson('/api/get_daily_goals', [])
            ->assertStatus(422)
            ->assertJsonPath('data.errors.record_date.0', 'The record date field is required.');
    }

    public function test_get_daily_goals_reads_requested_record_date(): void
    {
        $user = User::factory()->create();
        $this->actingAs($user, 'web');
        $goalSetId = $this->createUserGoalSet($user);

        UserGoal::query()->create([
            'user_id' => $user->id,
            'user_goal_set_id' => $goalSetId,
            'condition_type' => GoalConditionType::LOW,
            'goal_title' => '물 마시기',
            'is_active' => true,
        ]);

        DailyRecord::query()->create([
            'user_id' => $user->id,
            'user_goal_set_id' => $goalSetId,
            'selected_condition_type' => GoalConditionType::LOW,
            'is_success' => false,
            'record_date' => '2026-04-02',
            'record_status' => RecordStatusType::ACTIVE,
            'scheduled_day_ends_at' => CarbonImmutable::parse('2026-04-02')->endOfDay(),
        ]);

        $this->postJson('/api/get_daily_goals', ['record_date' => '2026-04-02'])
            ->assertOk()
            ->assertJsonPath('data.content.selected_today_condition', GoalConditionType::LOW->value)
            ->assertJsonPath('data.content.is_success', false)
            ->assertJsonPath('data.content.record_status', RecordStatusType::ACTIVE->value)
            ->assertJsonCount(1, 'data.content.user_goals');

        $this->postJson('/api/get_daily_goals', ['record_date' => '2026-04-03'])
            ->assertOk()
            ->assertJsonPath('data.content.selected_today_condition', null)
            ->assertJsonCount(0, 'data.content.user_goals');
    }

    public function test_user_has_recent_seven_daily_records_with_four_successes_and_three_failures(): void
    {
        $today = CarbonImmutable::today();
        $user = User::factory()->create();
        $goalSetId = $this->createUserGoalSet($user);

        foreach (GoalConditionType::cases() as $conditionType) {
            foreach (range(1, 3) as $index) {
                UserGoal::query()->create([
                    'user_id' => $user->id,
                    'user_goal_set_id' => $goalSetId,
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
                'user_goal_set_id' => $goalSetId,
                'selected_condition_type' => $conditionType,
                'is_success' => $isSuccess,
                'record_date' => $recordDate->toDateString(),
                'record_status' => RecordStatusType::CLOSED,
                'ended_at' => $recordDate->endOfDay(),
                'day_ends_at' => $recordDate->endOfDay(),
            ]);

            $userGoals = UserGoal::query()
                ->where('user_id', $user->id)
                ->where('user_goal_set_id', $goalSetId)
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
        $goalSetId = $this->createUserGoalSet($user);

        $userGoal = UserGoal::query()->create([
            'user_id' => $user->id,
            'user_goal_set_id' => $goalSetId,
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
                'user_goal_set_id' => $goalSetId,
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

        $this->postJson('/api/get_monthly_records', ['year' => 2026, 'month' => 4])
            ->assertOk()
            ->assertJsonCount(1, 'data.content')
            ->assertJsonPath('data.content.0.record_date', '2026-04-02')
            ->assertJsonPath('data.content.0.is_success', true)
            ->assertJsonMissingPath('data.content.0.daily_record_goals');
    }

    public function test_get_daily_goals_reads_goals_from_records_goal_set_after_goals_are_reset(): void
    {
        $user = User::factory()->create();
        $this->actingAs($user, 'web');
        $oldGoalSetId = $this->createUserGoalSet($user);
        $newGoalSetId = $this->createUserGoalSet($user);

        $oldWaterGoal = $this->createUserGoal($user, $oldGoalSetId, GoalConditionType::LOW, '예전 물 마시기', false);
        $this->createUserGoal($user, $oldGoalSetId, GoalConditionType::LOW, '예전 산책하기', false);
        $this->createUserGoal($user, $newGoalSetId, GoalConditionType::LOW, '현재 운동하기', true);

        $dailyRecord = $this->createDailyRecord(
            $user,
            $oldGoalSetId,
            GoalConditionType::LOW,
            '2026-04-02',
            RecordStatusType::CLOSED,
            false
        );

        DailyRecordGoal::query()->create([
            'daily_record_id' => $dailyRecord->id,
            'user_goal_id' => $oldWaterGoal->id,
            'goal_title_snapshot' => $oldWaterGoal->goal_title,
            'condition_type_snapshot' => $oldWaterGoal->condition_type,
        ]);

        $this->postJson('/api/get_daily_goals', ['record_date' => '2026-04-02'])
            ->assertOk()
            ->assertJsonPath('data.content.selected_today_condition', GoalConditionType::LOW->value)
            ->assertJsonCount(2, 'data.content.user_goals')
            ->assertJsonCount(1, 'data.content.daily_record_goals')
            ->assertJsonFragment(['goal_title' => '예전 물 마시기'])
            ->assertJsonFragment(['goal_title' => '예전 산책하기'])
            ->assertJsonMissing(['goal_title' => '현재 운동하기']);
    }

    public function test_get_daily_goals_streak_count_stops_at_previous_day_failure(): void
    {
        $user = User::factory()->create();
        $this->actingAs($user, 'web');
        $goalSetId = $this->createUserGoalSet($user);

        $this->createUserGoal($user, $goalSetId, GoalConditionType::LOW, '물 마시기');

        $this->createDailyRecord(
            $user,
            $goalSetId,
            GoalConditionType::LOW,
            '2026-04-01',
            RecordStatusType::CLOSED,
            true
        );
        $this->createDailyRecord(
            $user,
            $goalSetId,
            GoalConditionType::LOW,
            '2026-04-02',
            RecordStatusType::CLOSED,
            true
        );
        $this->createDailyRecord(
            $user,
            $goalSetId,
            GoalConditionType::LOW,
            '2026-04-03',
            RecordStatusType::CLOSED,
            false
        );
        $this->createDailyRecord(
            $user,
            $goalSetId,
            GoalConditionType::LOW,
            '2026-04-04',
            RecordStatusType::ACTIVE,
            false
        );

        $this->postJson('/api/get_daily_goals', [
            'record_date' => '2026-04-04',
            'include_streak' => true,
        ])
            ->assertOk()
            ->assertJsonPath('data.content.streak_count', 0);
    }

    public function test_get_daily_goals_streak_count_counts_consecutive_successes_before_record_date(): void
    {
        $user = User::factory()->create();
        $this->actingAs($user, 'web');
        $goalSetId = $this->createUserGoalSet($user);

        $this->createUserGoal($user, $goalSetId, GoalConditionType::LOW, '물 마시기');

        $this->createDailyRecord(
            $user,
            $goalSetId,
            GoalConditionType::LOW,
            '2026-04-01',
            RecordStatusType::CLOSED,
            false
        );
        $this->createDailyRecord(
            $user,
            $goalSetId,
            GoalConditionType::LOW,
            '2026-04-02',
            RecordStatusType::CLOSED,
            true
        );
        $this->createDailyRecord(
            $user,
            $goalSetId,
            GoalConditionType::LOW,
            '2026-04-03',
            RecordStatusType::CLOSED,
            true
        );
        $this->createDailyRecord(
            $user,
            $goalSetId,
            GoalConditionType::LOW,
            '2026-04-04',
            RecordStatusType::ACTIVE,
            false
        );

        $this->postJson('/api/get_daily_goals', [
            'record_date' => '2026-04-04',
            'include_streak' => true,
        ])
            ->assertOk()
            ->assertJsonPath('data.content.streak_count', 2);
    }

    public function test_get_daily_goals_does_not_calculate_streak_count_by_default(): void
    {
        $user = User::factory()->create();
        $this->actingAs($user, 'web');
        $goalSetId = $this->createUserGoalSet($user);

        $this->createUserGoal($user, $goalSetId, GoalConditionType::LOW, '물 마시기');

        $this->createDailyRecord(
            $user,
            $goalSetId,
            GoalConditionType::LOW,
            '2026-04-03',
            RecordStatusType::CLOSED,
            true
        );
        $this->createDailyRecord(
            $user,
            $goalSetId,
            GoalConditionType::LOW,
            '2026-04-04',
            RecordStatusType::ACTIVE,
            false
        );

        $this->postJson('/api/get_daily_goals', ['record_date' => '2026-04-04'])
            ->assertOk()
            ->assertJsonPath('data.content.streak_count', null);
    }

    public function test_set_daily_goal_record_calculates_success_from_records_goal_set(): void
    {
        $user = User::factory()->create();
        $recordGoalSetId = $this->createUserGoalSet($user);
        $otherGoalSetId = $this->createUserGoalSet($user);

        $this->createUserGoal($user, $recordGoalSetId, GoalConditionType::LOW, '물 마시기');
        $this->createUserGoal($user, $recordGoalSetId, GoalConditionType::LOW, '산책하기');
        $this->createUserGoal($user, $otherGoalSetId, GoalConditionType::LOW, '현재 추가 목표');

        $this->createDailyRecord(
            $user,
            $recordGoalSetId,
            GoalConditionType::LOW,
            now()->toDateString(),
            RecordStatusType::ACTIVE,
            false
        );

        $service = app(DailyRecordGoalService::class);

        $firstResult = $service->set_daily_goal_record(
            $user->id,
            now()->toDateString(),
            GoalConditionType::LOW,
            '물 마시기'
        );

        $this->assertFalse($firstResult['is_success']);

        $secondResult = $service->set_daily_goal_record(
            $user->id,
            now()->toDateString(),
            GoalConditionType::LOW,
            '산책하기'
        );

        $this->assertTrue($secondResult['is_success']);
        $this->assertEquals(RecordStatusType::CLOSED, $secondResult['record_status']);
    }

    private function createUserGoalSet(User $user): int
    {
        return DB::table('user_goal_sets')->insertGetId([
            'user_id' => $user->id,
            'created_at' => now(),
            'updated_at' => now(),
        ]);
    }

    private function createUserGoal(
        User $user,
        int $goalSetId,
        GoalConditionType $conditionType,
        string $goalTitle,
        bool $isActive = true
    ): UserGoal {
        return UserGoal::query()->create([
            'user_id' => $user->id,
            'user_goal_set_id' => $goalSetId,
            'condition_type' => $conditionType,
            'goal_title' => $goalTitle,
            'is_active' => $isActive,
        ]);
    }

    private function createDailyRecord(
        User $user,
        int $goalSetId,
        GoalConditionType $conditionType,
        string $recordDate,
        RecordStatusType $recordStatus,
        bool $isSuccess
    ): DailyRecord {
        return DailyRecord::query()->create([
            'user_id' => $user->id,
            'user_goal_set_id' => $goalSetId,
            'selected_condition_type' => $conditionType,
            'is_success' => $isSuccess,
            'record_date' => $recordDate,
            'record_status' => $recordStatus,
            'scheduled_day_ends_at' => CarbonImmutable::parse($recordDate)->endOfDay(),
            'ended_at' => $recordStatus === RecordStatusType::ACTIVE
                ? null
                : CarbonImmutable::parse($recordDate)->endOfDay(),
        ]);
    }
}
