<?php

namespace Tests\Feature;

use App\Enums\UserStatus;
use App\Models\User;
use Carbon\CarbonImmutable;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class LoginUserDailyGoalsTest extends TestCase
{
    use RefreshDatabase;

    public function test_guest_receives_empty_user_and_goals(): void
    {
        $this->getJson('/api/get_login_user_daily_goals')->assertOk()
            ->assertJsonPath('data.content.user', null)
            ->assertJsonPath('data.content.daily_goals', null);
    }

    public function test_session_user_without_records_receives_user_and_current_day(): void
    {
        $this->travelTo(CarbonImmutable::parse('2026-12-11 02:00:00'));
        $user = User::factory()->create(['day_ends_at' => '03:00:00']);
        $this->actingAs($user)->getJson('/api/get_login_user_daily_goals')->assertOk()
            ->assertJsonPath('data.content.user.nickname', $user->nickname)
            ->assertJsonPath('data.content.daily_goals.record_date', null)
            ->assertJsonPath('data.content.daily_goals.scheduled_day_ends_at', null)
            ->assertJsonPath('data.content.daily_goals.current_record_date', '2026-12-10');
    }

    public function test_initialization_returns_previous_days_completed_goals_before_cutoff(): void
    {
        $this->travelTo(CarbonImmutable::parse('2026-12-10 12:00:00'));
        $user = User::factory()->create(['day_ends_at' => '03:00:00']);
        $this->actingAs($user);
        $goals = collect(['low', 'mid', 'high'])->mapWithKeys(fn ($level) => [
            $level => [['id' => $level, 'content' => '물 마시기']],
        ])->all();
        $this->postJson('/api/user_goals_store', $goals)->assertOk();
        $this->postJson('/api/set_daily_condition', ['condition_type' => 'low'])->assertOk();
        $this->postJson('/api/set_daily_goal_record', ['condition_type' => 'low', 'goal_title' => '물 마시기'])->assertOk();
        $this->travelTo(CarbonImmutable::parse('2026-12-11 02:00:00'));
        $this->getJson('/api/get_login_user_daily_goals')->assertOk()
            ->assertJsonPath('data.content.user.username', $user->username)
            ->assertJsonPath('data.content.daily_goals.record_date', '2026-12-10')
            ->assertJsonPath('data.content.daily_goals.is_success', true)
            ->assertJsonPath('data.content.daily_goals.daily_record_goals.0.goal_title_snapshot', '물 마시기');
        $this->travelTo(CarbonImmutable::parse('2026-12-11 03:00:00'));
        $this->getJson('/api/get_login_user_daily_goals')->assertOk()
            ->assertJsonPath('data.content.daily_goals.record_date', null)
            ->assertJsonPath('data.content.daily_goals.current_record_date', '2026-12-11');
    }

    public function test_mobile_token_initialization_reads_only_its_own_user(): void
    {
        User::factory()->create(['nickname' => '다른회원']);
        $user = User::factory()->create(['nickname' => '앱회원']);
        $token = $user->createToken('mobile-app')->plainTextToken;
        $this->withToken($token)->getJson('/api/get_login_user_daily_goals')->assertOk()
            ->assertJsonPath('data.content.user.nickname', '앱회원')
            ->assertJsonPath('data.content.daily_goals.daily_record_goals', []);
    }

    public function test_pending_user_cannot_initialize(): void
    {
        $user = User::factory()->create(['status' => UserStatus::WITHDRAWAL_PENDING]);
        $this->actingAs($user)->getJson('/api/get_login_user_daily_goals')->assertStatus(403);
    }
}
