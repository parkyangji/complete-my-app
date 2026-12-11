<?php

namespace Tests\Feature;

use App\Enums\GoalConditionType;
use App\Enums\RecordStatusType;
use App\Enums\UserStatus;
use App\Exceptions\AppException;
use App\Models\DailyRecord;
use App\Models\DailyRecordGoal;
use App\Models\RecordResetHistory;
use App\Models\SocialAccount;
use App\Models\User;
use App\Models\UserGoal;
use App\Models\UserGoalSet;
use App\Services\AuthService;
use App\Services\DailyRecordManager;
use App\Services\TemporaryAuthCodeService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\Client\ConnectionException;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Http;
use RuntimeException;
use Tests\TestCase;

class WithdrawalTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        config()->set('services.kakao.admin_key', 'test-admin-key');
        Http::preventStrayRequests();
    }

    public function test_guest_cannot_withdraw(): void
    {
        $this->postJson('/api/withdraw')->assertUnauthorized();
    }

    public function test_regular_member_is_deleted_with_all_related_data_and_other_member_is_preserved(): void
    {
        $user = $this->memberWithData();
        $other = $this->memberWithData();
        $this->actingAs($user)->postJson('/api/withdraw', ['user_id' => $other->id])
            ->assertOk()->assertJsonPath('data.content.status', 'completed');

        $this->assertModelMissing($user);
        $this->assertModelExists($other);
        foreach (['daily_records', 'user_goals', 'user_goal_sets', 'record_reset_histories', 'sessions', 'temporary_auth_codes'] as $table) {
            $this->assertDatabaseMissing($table, ['user_id' => $user->id]);
            $this->assertDatabaseHas($table, ['user_id' => $other->id]);
        }
        $this->assertDatabaseCount('daily_record_goals', 1);
        $this->assertDatabaseMissing('personal_access_tokens', ['tokenable_id' => $user->id]);
        $this->assertDatabaseMissing('password_reset_tokens', ['username' => $user->username]);
        $this->assertGuest();
        Http::assertNothingSent();
    }

    public function test_kakao_unlink_happens_only_after_personal_data_and_authentication_have_been_erased(): void
    {
        $user = $this->memberWithData(true);
        $this->freezeTime();
        Http::fake(function ($request) use ($user) {
            $pending = $user->fresh();
            $this->assertSame(UserStatus::WITHDRAWAL_PENDING, $pending->status);
            $this->assertSame(now()->toDateTimeString(), $pending->withdrawal_at->toDateTimeString());
            $this->assertNull($pending->phone);
            $this->assertNull($pending->password);
            $this->assertNull($pending->remember_token);
            $this->assertNull($pending->profile_url);
            $this->assertNull($pending->created_at);
            $this->assertNull($pending->updated_at);
            $this->assertSame($user->username, $pending->username);
            $this->assertSame($user->nickname, $pending->nickname);
            $this->assertSame($user->day_ends_at, $pending->day_ends_at);
            foreach (['daily_records', 'user_goals', 'user_goal_sets', 'record_reset_histories', 'sessions', 'temporary_auth_codes'] as $table) {
                $this->assertDatabaseCount($table, 0);
            }
            $this->assertDatabaseCount('personal_access_tokens', 0);
            $this->assertDatabaseCount('password_reset_tokens', 0);
            $this->assertSame('KakaoAK test-admin-key', $request->header('Authorization')[0]);
            $this->assertSame('user_id', $request['target_id_type']);
            $this->assertSame('123456789', $request['target_id']);
            $this->assertSame('https://kapi.kakao.com/v1/user/unlink', $request->url());

            return Http::response(['id' => 123456789]);
        });

        $this->actingAs($user)->postJson('/api/withdraw')
            ->assertOk()->assertJsonPath('data.content.status', 'completed');

        $this->assertModelMissing($user);
        $this->assertDatabaseCount('social_accounts', 0);
        Http::assertSentCount(1);
    }

    public function test_kakao_failure_returns_accepted_and_scheduler_completes_the_pending_account(): void
    {
        $user = $this->memberWithData(true);
        Http::fakeSequence()->push(['code' => -1], 500)->push(['id' => 123456789]);

        $this->actingAs($user)->postJson('/api/withdraw')->assertStatus(202)
            ->assertJsonPath('data.success', true)
            ->assertJsonPath('data.content.status', 'withdrawal_pending');

        $this->assertDatabaseHas('users', ['id' => $user->id, 'status' => 'withdrawal_pending']);
        $this->assertDatabaseHas('social_accounts', ['user_id' => $user->id, 'provider_id' => '123456789']);
        $this->assertDatabaseCount('daily_records', 0);
        $this->assertGuest();
        $this->assertSame(0, Artisan::call('users:complete-withdrawals'));
        $this->assertModelMissing($user);
        $this->assertDatabaseCount('social_accounts', 0);
    }

    public function test_timeout_keeps_minimal_pending_information(): void
    {
        $user = $this->memberWithData(true);
        Http::fake(fn () => throw new ConnectionException('테스트 타임아웃'));
        $this->actingAs($user)->postJson('/api/withdraw')->assertStatus(202);
        $this->assertDatabaseHas('users', ['id' => $user->id, 'status' => 'withdrawal_pending']);
        $this->assertSame(1, Artisan::call('users:complete-withdrawals'));
        $this->assertModelExists($user);
    }

    public function test_missing_admin_key_does_not_start_deletion(): void
    {
        $user = $this->memberWithData(true);
        config()->set('services.kakao.admin_key', null);

        $this->actingAs($user)->postJson('/api/withdraw')->assertStatus(503);

        $this->assertTrue($user->fresh()->isActive());
        $this->assertSame($user->phone, $user->fresh()->phone);
        $this->assertDatabaseCount('daily_records', 1);
        $this->assertDatabaseCount('personal_access_tokens', 1);
        Http::assertNothingSent();
    }

    public function test_first_transaction_failure_rolls_back_all_data_and_never_calls_kakao(): void
    {
        $user = $this->memberWithData(true);
        User::updating(function ($updated) {
            if ($updated->status === UserStatus::WITHDRAWAL_PENDING) {
                throw new RuntimeException('테스트 상태 저장 실패');
            }
        });
        try {
            $this->actingAs($user)->postJson('/api/withdraw')->assertStatus(500);
        } finally {
            User::flushEventListeners();
        }
        $this->assertTrue($user->fresh()->isActive());
        foreach (['daily_records', 'daily_record_goals', 'user_goals', 'user_goal_sets', 'record_reset_histories', 'sessions', 'temporary_auth_codes', 'personal_access_tokens', 'password_reset_tokens'] as $table) {
            $this->assertDatabaseCount($table, 1);
        }
        Http::assertNothingSent();
    }

    public function test_final_db_failure_is_retried_even_when_kakao_is_already_unlinked(): void
    {
        $user = $this->memberWithData(true);
        Http::fakeSequence()->push(['id' => 123456789])->push(['code' => -101, 'msg' => 'NotRegisteredUserException'], 400);
        $fail = true;
        User::deleting(function () use (&$fail) {
            if ($fail) {
                throw new RuntimeException('테스트 최종 삭제 실패');
            }
        });
        try {
            $this->actingAs($user)->postJson('/api/withdraw')->assertStatus(202);
            $this->assertDatabaseHas('users', ['id' => $user->id, 'status' => 'withdrawal_pending']);
            $this->assertDatabaseCount('daily_records', 0);
            $fail = false;
            $this->assertSame(0, Artisan::call('users:complete-withdrawals'));
        } finally {
            User::flushEventListeners();
        }
        $this->assertModelMissing($user);
        Http::assertSentCount(2);
    }

    public function test_non_unlink_errors_and_wrong_success_id_do_not_delete_pending_users(): void
    {
        $user = $this->memberWithData(true);
        $user->forceFill(['status' => UserStatus::WITHDRAWAL_PENDING, 'withdrawal_at' => now()])->save();
        foreach ([[401, ['code' => -401]], [400, ['code' => -103]], [200, ['id' => 999]]] as [$status, $body]) {
            Http::fake(['*' => Http::response($body, $status)]);
            $this->assertFalse(app(AuthService::class)->finish_withdrawal($user->id));
            $this->assertModelExists($user);
        }
    }

    public function test_pending_users_cannot_use_api_or_be_exposed_by_initial_user_endpoint(): void
    {
        $user = User::factory()->create(['status' => UserStatus::WITHDRAWAL_PENDING, 'withdrawal_at' => now()]);
        $this->actingAs($user)->getJson('/api/get_my_page_summary')->assertForbidden();
        $this->postJson('/api/reset_records')->assertForbidden();
        $this->postJson('/api/withdraw')->assertForbidden();
        $this->getJson('/api/get_init_user')->assertForbidden();
    }

    public function test_guest_can_initialize_without_a_user(): void
    {
        $this->getJson('/api/get_init_user')->assertOk()->assertJsonPath('data.content.user', null);
    }

    public function test_active_session_user_can_initialize(): void
    {
        $user = User::factory()->create();

        $this->actingAs($user)->getJson('/api/get_init_user')
            ->assertOk()->assertJsonPath('data.content.user.username', $user->username);
    }

    public function test_initialization_checks_bearer_token_user_status(): void
    {
        $user = User::factory()->create();
        $token = $user->createToken('test')->plainTextToken;

        $this->withToken($token)->getJson('/api/get_init_user')
            ->assertOk()->assertJsonPath('data.content.user.username', $user->username);

        $user->forceFill(['status' => UserStatus::WITHDRAWAL_PENDING, 'withdrawal_at' => now()])->save();
        // 다음 요청은 인증 가드도 새로 사용자 상태를 조회하도록 한다.
        $this->app['auth']->forgetGuards();

        $this->withToken($token)->getJson('/api/get_init_user')->assertForbidden();
    }

    public function test_pending_users_cannot_login_with_password_or_receive_mobile_tokens(): void
    {
        $user = User::factory()->create(['username' => 'pending-test', 'status' => UserStatus::WITHDRAWAL_PENDING]);
        $this->postJson('/api/login', ['username' => 'pending-test', 'password' => 'password'])
            ->assertJsonPath('data.success', false);
        $code = app(TemporaryAuthCodeService::class)->createMobileExchangeCode($user);
        $this->postJson('/api/oauth/mobile/exchange', ['code' => $code])->assertForbidden();
        $this->assertDatabaseCount('personal_access_tokens', 0);
    }

    public function test_pending_kakao_user_cannot_sign_in_again(): void
    {
        $user = $this->memberWithData(true);
        $user->forceFill(['status' => UserStatus::WITHDRAWAL_PENDING])->save();
        Http::fake(['*' => Http::response(['id' => 123456789, 'kakao_account' => ['profile' => ['nickname' => 'test']]])]);

        $this->expectException(AppException::class);
        app(AuthService::class)->find_or_create_kakao_user(['access_token' => 'test-only']);
    }

    public function test_stale_record_write_is_blocked_after_pending_status_and_active_users_are_not_finalized(): void
    {
        $active = User::factory()->create();
        $this->assertFalse(app(AuthService::class)->finish_withdrawal($active->id));
        $active->forceFill(['status' => UserStatus::WITHDRAWAL_PENDING])->save();
        $this->expectException(AppException::class);
        DB::transaction(fn () => app(DailyRecordManager::class)->lock_user_for_record_write($active->id));
    }

    private function memberWithData(bool $kakao = false): User
    {
        $user = User::factory()->create([
            'profile_url' => 'https://example.com/profile.png',
            'day_ends_at' => '03:00:00',
        ]);
        $set = UserGoalSet::create(['user_id' => $user->id]);
        $goal = UserGoal::create([
            'user_id' => $user->id, 'user_goal_set_id' => $set->id,
            'condition_type' => GoalConditionType::LOW, 'goal_title' => '목표', 'is_active' => true,
        ]);
        $record = DailyRecord::create([
            'user_id' => $user->id, 'user_goal_set_id' => $set->id,
            'selected_condition_type' => GoalConditionType::LOW, 'record_status' => RecordStatusType::ACTIVE,
            'record_date' => now()->toDateString(), 'memo' => '개인 메모',
        ]);
        DailyRecordGoal::create([
            'daily_record_id' => $record->id, 'user_goal_id' => $goal->id,
            'goal_title_snapshot' => '목표', 'condition_type_snapshot' => GoalConditionType::LOW,
        ]);
        RecordResetHistory::create(['user_id' => $user->id, 'completed_at' => now()]);
        DB::table('sessions')->insert(['id' => 'session-'.$user->id, 'user_id' => $user->id, 'payload' => 'private', 'last_activity' => now()->timestamp]);
        DB::table('password_reset_tokens')->insert(['username' => $user->username, 'token' => 'test-only', 'created_at' => now()]);
        $user->createToken('test-device');
        app(TemporaryAuthCodeService::class)->createMobileExchangeCode($user);
        if ($kakao) {
            SocialAccount::create(['user_id' => $user->id, 'provider_name' => 'kakao', 'provider_id' => '123456789']);
        }

        return $user;
    }
}
