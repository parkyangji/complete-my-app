<?php

namespace Tests\Feature;

use App\Enums\GoalConditionType;
use App\Models\DailyRecord;
use App\Models\User;
use App\Models\UserGoal;
use Carbon\CarbonImmutable;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class WidgetTest extends TestCase
{
    use RefreshDatabase;

    public function test_widget_selects_and_completes_the_current_day_using_the_existing_policy(): void
    {
        $this->travelTo(CarbonImmutable::parse('2026-12-21 01:00:00', 'Asia/Seoul'));
        $user = User::factory()->create(['day_ends_at' => '03:00:00']);
        $this->getJson('/api/widget')->assertUnauthorized();
        $this->actingAs($user);
        $this->getJson('/api/widget')
            ->assertOk()
            ->assertJsonPath('data.content.goal_set_id', null);

        [$setId, $goalId] = $this->createGoal($user);
        $this->getJson('/api/widget')
            ->assertOk()
            ->assertJsonPath('data.content.record_date', '2026-12-20')
            ->assertJsonPath('data.content.deadline_at', '2026-12-21T03:00:00+09:00')
            ->assertJsonPath('data.content.goal_set_id', $setId);

        $condition = [
            'record_date' => '2026-12-20',
            'goal_set_id' => $setId,
            'condition_type' => 'mid',
        ];
        $recordId = $this->postJson('/api/widget/condition', $condition)
            ->assertOk()
            ->assertJsonPath('data.content.goals.0.completed', false)
            ->json('data.content.record_id');

        $this->postJson('/api/widget/condition', $condition)
            ->assertOk()->assertJsonPath('data.content.record_id', $recordId);
        $this->postJson('/api/widget/condition', array_replace($condition, ['condition_type' => 'low']))
            ->assertConflict();
        $this->assertDatabaseCount('daily_records', 1);

        $target = ['record_date' => '2026-12-20', 'record_id' => $recordId, 'goal_id' => $goalId];
        $this->postJson('/api/widget/goal', $target)->assertOk()
            ->assertJsonPath('data.content.status', 'closed')
            ->assertJsonPath('data.content.goals.0.completed', true);
        $this->postJson('/api/widget/goal', $target)->assertOk();
        $this->assertDatabaseCount('daily_record_goals', 1);

        $this->travelTo(CarbonImmutable::parse('2026-12-21 03:00:00', 'Asia/Seoul'));
        $this->postJson('/api/widget/goal', $target)->assertConflict();
        $this->getJson('/api/widget')->assertJsonPath('data.content.record_id', null);
    }

    public function test_a_stale_record_cannot_complete_an_identically_named_replacement_goal(): void
    {
        $user = User::factory()->create();
        $this->actingAs($user);
        [, $goalId] = $this->createGoal($user);
        $original = $this->postJson('/api/set_daily_condition', ['condition_type' => 'mid'])->assertOk();
        $first = DailyRecord::firstOrFail();
        $this->postJson('/api/set_daily_condition', ['condition_type' => 'mid'])->assertOk();

        $this->postJson('/api/widget/goal', [
            'record_date' => $original->json('data.content.record_date'),
            'record_id' => $first->id,
            'goal_id' => $goalId,
        ])->assertConflict();
        $this->assertDatabaseCount('daily_record_goals', 0);
    }

    public function test_widget_matches_the_goal_id_when_titles_are_identical(): void
    {
        $user = User::factory()->create();
        $this->actingAs($user);
        [$setId, $firstGoalId] = $this->createGoal($user);
        $second = UserGoal::findOrFail($firstGoalId)->replicate();
        $second->save();

        $date = $this->getJson('/api/widget')->json('data.content.record_date');
        $record = $this->postJson('/api/widget/condition', [
            'record_date' => $date, 'goal_set_id' => $setId, 'condition_type' => 'mid',
        ])->assertOk();

        $this->postJson('/api/widget/goal', [
            'record_date' => $date,
            'record_id' => $record->json('data.content.record_id'),
            'goal_id' => $second->id,
        ])->assertOk()
            ->assertJsonPath('data.content.goals.0.id', $firstGoalId)
            ->assertJsonPath('data.content.goals.0.completed', false)
            ->assertJsonPath('data.content.goals.1.id', $second->id)
            ->assertJsonPath('data.content.goals.1.completed', true);
    }

    private function createGoal(User $user): array
    {
        $set = $user->userGoalSets()->create();
        $goal = UserGoal::create([
            'user_id' => $user->id,
            'user_goal_set_id' => $set->id,
            'condition_type' => GoalConditionType::MID,
            'goal_title' => '물 마시기',
            'is_active' => true,
        ]);

        return [$set->id, $goal->id];
    }
}
