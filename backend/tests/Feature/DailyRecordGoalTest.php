<?php

namespace Tests\Feature;

use App\Enums\GoalConditionType;
use App\Enums\RecordStatusType;
use App\Models\DailyRecord;
use App\Models\User;
use App\Models\UserGoal;
use App\Services\DailyRecordGoalService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class DailyRecordGoalTest extends TestCase
{
    use RefreshDatabase;

    public function test_goal_endpoints_require_authentication(): void
    {
        $this->postJson('/api/user_goals_store', [])->assertStatus(401);
        $this->postJson('/api/set_daily_condition', ['condition_type' => GoalConditionType::LOW->value])->assertStatus(401);
        $this->getJson('/api/get_daily_goals')->assertStatus(401);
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
}
