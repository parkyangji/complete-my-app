<?php

namespace Tests\Feature;

use App\Enums\GoalConditionType;
use App\Enums\RecordStatusType;
use App\Models\DailyRecord;
use App\Models\DailyRecordGoal;
use App\Models\RecordResetHistory;
use App\Models\User;
use App\Models\UserGoal;
use App\Models\UserGoalSet;
use App\Services\AuthService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use RuntimeException;
use Tests\TestCase;

class RecordResetTest extends TestCase
{
    use RefreshDatabase;

    public function test_guest_cannot_reset_records(): void
    {
        $this->postJson('/api/reset_records')->assertUnauthorized();
        $this->assertDatabaseCount('record_reset_histories', 0);
    }

    public function test_reset_deletes_all_record_states_and_old_goals_but_preserves_current_goals_and_account(): void
    {
        $this->freezeTime();
        $user = User::factory()->create([
            'nickname' => '유지할 닉네임',
            'profile_url' => '/storage/profiles/test.jpg',
            'day_ends_at' => '03:00:00',
        ]);
        $originalUser = $user->getAttributes();
        $oldGoal = $this->createGoal($user, false);
        $currentGoal = $this->createGoal($user, true);
        $anotherCurrentGoal = UserGoal::create([
            'user_id' => $user->id, 'user_goal_set_id' => $currentGoal->user_goal_set_id,
            'condition_type' => GoalConditionType::MID, 'goal_title' => '산책하기', 'is_active' => true,
        ]);
        $inactiveGoalInCurrentSet = UserGoal::create([
            'user_id' => $user->id, 'user_goal_set_id' => $currentGoal->user_goal_set_id,
            'condition_type' => GoalConditionType::HIGH, 'goal_title' => '과거 목표', 'is_active' => false,
        ]);
        $emptySet = UserGoalSet::create(['user_id' => $user->id]);
        foreach (RecordStatusType::cases() as $status) {
            $this->createRecord($user, $oldGoal, $status, now()->subDay()->toDateString());
        }
        $this->createRecord($user, $currentGoal, RecordStatusType::ACTIVE, now()->toDateString());

        $response = $this->actingAs($user)->postJson('/api/reset_records');

        $response->assertOk()
            ->assertJsonPath('data.success', true)
            ->assertJsonPath('data.message', '전체 기록이 초기화됐어요.')
            ->assertJsonPath('data.content', null);
        $this->assertDatabaseCount('daily_records', 0);
        $this->assertDatabaseCount('daily_record_goals', 0);
        $this->assertModelMissing($oldGoal);
        $this->assertDatabaseMissing('user_goal_sets', ['id' => $oldGoal->user_goal_set_id]);
        $this->assertModelMissing($emptySet);
        $this->assertDatabaseHas('user_goals', $currentGoal->getRawOriginal());
        $this->assertModelExists($anotherCurrentGoal);
        $this->assertModelMissing($inactiveGoalInCurrentSet);
        $this->assertDatabaseCount('user_goals', 2);
        $this->assertDatabaseCount('user_goal_sets', 1);
        $this->assertDatabaseHas('user_goal_sets', ['id' => $currentGoal->user_goal_set_id]);
        $this->assertEquals($originalUser, $user->fresh()->getAttributes());
        $this->assertAuthenticatedAs($user);
        $this->assertDatabaseHas('record_reset_histories', [
            'user_id' => $user->id,
            'completed_at' => now()->toDateTimeString(),
        ]);
        $this->assertEqualsCanonicalizing(
            ['id', 'user_id', 'completed_at'],
            Schema::getColumnListing('record_reset_histories')
        );
    }

    public function test_request_cannot_reset_another_users_records_or_history(): void
    {
        $user = User::factory()->create();
        $otherUser = User::factory()->create();
        $ownGoal = $this->createGoal($user, false);
        $otherGoal = $this->createGoal($otherUser, false);
        $ownRecord = $this->createRecord($user, $ownGoal);
        $otherRecord = $this->createRecord($otherUser, $otherGoal);
        $otherHistory = RecordResetHistory::create(['user_id' => $otherUser->id, 'completed_at' => now()]);

        $this->actingAs($user)->postJson('/api/reset_records', ['user_id' => $otherUser->id])
            ->assertOk()->assertJsonPath('data.success', true);

        $this->assertModelMissing($ownRecord);
        $this->assertModelExists($otherRecord);
        $this->assertModelExists($otherGoal);
        $this->assertModelExists($otherHistory);
        $this->assertDatabaseHas('user_goal_sets', ['id' => $otherGoal->user_goal_set_id]);
        $this->assertDatabaseHas('daily_record_goals', ['daily_record_id' => $otherRecord->id]);
        $this->assertDatabaseCount('record_reset_histories', 2);
    }

    public function test_empty_and_repeated_resets_succeed_and_keep_previous_completion_history(): void
    {
        $user = User::factory()->create();
        $goal = $this->createGoal($user, true);

        $this->actingAs($user)->postJson('/api/reset_records')->assertOk();
        $this->postJson('/api/reset_records')->assertOk();

        $this->assertModelExists($goal);
        $this->assertDatabaseCount('record_reset_histories', 2);
        $this->assertDatabaseCount('daily_records', 0);
    }

    public function test_user_without_goals_can_reset_records(): void
    {
        $user = User::factory()->create();

        $this->actingAs($user)->postJson('/api/reset_records')
            ->assertOk()->assertJsonPath('data.success', true);

        $this->assertDatabaseCount('record_reset_histories', 1);
    }

    public function test_failure_to_save_history_rolls_back_record_and_goal_deletion(): void
    {
        $user = User::factory()->create();
        $goal = $this->createGoal($user, false);
        $record = $this->createRecord($user, $goal);
        RecordResetHistory::creating(function () {
            throw new RuntimeException('초기화 이력 저장 실패');
        });

        try {
            app(AuthService::class)->reset_records($user->id);
            $this->fail('이력 저장 실패가 호출자에게 전달되어야 합니다.');
        } catch (RuntimeException $exception) {
            $this->assertSame('초기화 이력 저장 실패', $exception->getMessage());
        } finally {
            RecordResetHistory::flushEventListeners();
        }

        $this->assertModelExists($record);
        $this->assertModelExists($goal);
        $this->assertDatabaseHas('user_goal_sets', ['id' => $goal->user_goal_set_id]);
        $this->assertDatabaseHas('daily_record_goals', ['daily_record_id' => $record->id]);
        $this->assertDatabaseCount('record_reset_histories', 0);
    }

    public function test_reset_preserves_social_connection_session_and_authentication_records(): void
    {
        $user = User::factory()->create();
        $issuedToken = $user->createToken('test-device');
        $token = $issuedToken->accessToken;
        DB::table('social_accounts')->insert([
            'user_id' => $user->id, 'provider_name' => 'kakao', 'provider_id' => 'test-provider-id',
        ]);
        DB::table('sessions')->insert([
            'id' => 'test-session', 'user_id' => $user->id, 'payload' => '', 'last_activity' => now()->timestamp,
        ]);
        DB::table('temporary_auth_codes')->insert([
            'user_id' => $user->id, 'purpose' => 'test', 'token_hash' => str_repeat('a', 64),
            'expires_at' => now()->addMinute(),
        ]);

        $this->withToken($issuedToken->plainTextToken)->postJson('/api/reset_records')
            ->assertOk()->assertJsonPath('data.success', true);

        $this->assertModelExists($token);
        $this->assertDatabaseHas('social_accounts', ['user_id' => $user->id]);
        $this->assertDatabaseHas('sessions', ['id' => 'test-session', 'user_id' => $user->id]);
        $this->assertDatabaseHas('temporary_auth_codes', ['user_id' => $user->id]);
    }

    public function test_user_can_start_and_complete_a_new_record_using_preserved_goals(): void
    {
        $user = User::factory()->create();
        $goal = $this->createGoal($user, true);
        $this->createRecord($user, $goal);
        $this->actingAs($user)->postJson('/api/reset_records')->assertOk();

        $this->postJson('/api/get_daily_goals', [
            'record_date' => now()->toDateString(), 'include_streak' => true,
        ])->assertOk()
            ->assertJsonPath('data.content.selected_today_condition', null)
            ->assertJsonPath('data.content.streak_count', 0)
            ->assertJsonCount(0, 'data.content.daily_record_goals');
        $this->postJson('/api/set_daily_condition', ['condition_type' => GoalConditionType::LOW->value])
            ->assertOk()->assertJsonPath('data.success', true);
        $this->postJson('/api/set_daily_goal_record', [
            'condition_type' => GoalConditionType::LOW->value, 'goal_title' => $goal->goal_title,
        ])->assertOk()->assertJsonPath('data.content.is_success', true);
        $this->assertDatabaseCount('daily_records', 1);
        $this->assertDatabaseCount('daily_record_goals', 1);
    }

    public function test_history_is_deleted_with_its_user(): void
    {
        $user = User::factory()->create();
        $this->actingAs($user)->postJson('/api/reset_records')->assertOk();

        $user->delete();

        $this->assertDatabaseCount('record_reset_histories', 0);
    }

    private function createGoal(User $user, bool $active): UserGoal
    {
        $set = UserGoalSet::create(['user_id' => $user->id]);

        return UserGoal::create([
            'user_id' => $user->id, 'user_goal_set_id' => $set->id,
            'condition_type' => GoalConditionType::LOW, 'goal_title' => '물 마시기', 'is_active' => $active,
        ]);
    }

    private function createRecord(
        User $user,
        UserGoal $goal,
        RecordStatusType $status = RecordStatusType::CLOSED,
        ?string $date = null
    ): DailyRecord {
        $record = DailyRecord::create([
            'user_id' => $user->id, 'user_goal_set_id' => $goal->user_goal_set_id,
            'selected_condition_type' => GoalConditionType::LOW, 'memo' => '삭제할 메모',
            'record_date' => $date ?? now()->subDay()->toDateString(),
            'record_status' => $status, 'is_success' => $status === RecordStatusType::CLOSED,
        ]);
        DailyRecordGoal::create([
            'daily_record_id' => $record->id, 'user_goal_id' => $goal->id,
            'goal_title_snapshot' => $goal->goal_title, 'condition_type_snapshot' => GoalConditionType::LOW,
        ]);

        return $record;
    }
}
