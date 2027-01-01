<?php

namespace Tests\Feature;

use App\Enums\UserStatus;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Schema;
use Tests\TestCase;

class OnboardingTest extends TestCase
{
    use RefreshDatabase;

    /**
     * 신규 계정은 초기 조회와 새로고침에서 확인 전 상태를 유지한다.
     */
    public function test_new_user_remains_unseen_until_explicit_confirmation(): void
    {
        $user = User::factory()->create();
        $this->actingAs($user);

        foreach (['/api/get_init_user', '/api/get_login_user_daily_goals'] as $url) {
            $this->getJson($url)->assertOk()
                ->assertJsonPath('data.content.user.onboarding_seen_at', null);
        }

        $this->assertNull($user->fresh()->onboarding_seen_at);
    }

    /**
     * 웹 사용자의 가이드 확인은 본인 계정에 저장되고 다음 초기 조회에 반영된다.
     */
    public function test_session_confirmation_updates_only_authenticated_user(): void
    {
        $this->travelTo(now()->startOfSecond());
        $other = User::factory()->create();
        $user = User::factory()->create();

        $response = $this->actingAs($user)->postJson('/api/mark_onboarding_seen', [
            'user_id' => $other->id,
            'onboarding_seen_at' => '2000-01-01T00:00:00Z',
        ])->assertOk()->assertJsonPath('data.success', true);

        $seenAt = $response->json('data.content.user.onboarding_seen_at');
        $this->assertSame(now()->toISOString(), $seenAt);
        $this->assertTrue($user->fresh()->onboarding_seen_at->equalTo(now()));
        $this->assertNull($other->fresh()->onboarding_seen_at);
        $this->getJson('/api/get_login_user_daily_goals')->assertOk()
            ->assertJsonPath('data.content.user.onboarding_seen_at', $seenAt);
    }

    /**
     * 앱 토큰 인증에서도 같은 계정별 확인 API를 사용한다.
     */
    public function test_mobile_token_can_confirm_onboarding(): void
    {
        $user = User::factory()->create();
        $token = $user->createToken('mobile-app')->plainTextToken;

        $this->withToken($token)->postJson('/api/mark_onboarding_seen')->assertOk()
            ->assertJsonPath('data.content.user.username', $user->username);

        $this->assertNotNull($user->fresh()->onboarding_seen_at);
    }

    /**
     * 중복 완료 요청이나 미리보기 재열람으로 최초 확인 시각을 덮어쓰지 않는다.
     */
    public function test_repeated_confirmation_preserves_first_seen_time(): void
    {
        $user = User::factory()->create();
        $this->actingAs($user);
        $first = $this->postJson('/api/mark_onboarding_seen')->assertOk()
            ->json('data.content.user.onboarding_seen_at');

        $this->travel(1)->day();
        $this->postJson('/api/mark_onboarding_seen')->assertOk()
            ->assertJsonPath('data.content.user.onboarding_seen_at', $first);
        $this->getJson('/api/get_init_user')->assertOk()
            ->assertJsonPath('data.content.user.onboarding_seen_at', $first);
    }

    /**
     * 비로그인 요청으로 계정의 확인 상태를 변경할 수 없다.
     */
    public function test_guest_cannot_confirm_onboarding(): void
    {
        $this->postJson('/api/mark_onboarding_seen')->assertUnauthorized();
    }

    /**
     * 탈퇴 처리 중인 계정은 가이드 확인을 저장할 수 없다.
     */
    public function test_pending_account_cannot_confirm_onboarding(): void
    {
        $user = User::factory()->create(['status' => UserStatus::WITHDRAWAL_PENDING]);
        $this->actingAs($user)->postJson('/api/mark_onboarding_seen')->assertForbidden();
        $this->assertNull($user->fresh()->onboarding_seen_at);
    }

    /**
     * 기록 초기화는 계정에 저장한 가이드 확인 상태를 유지한다.
     */
    public function test_record_reset_preserves_onboarding_confirmation(): void
    {
        $user = User::factory()->create();
        $this->actingAs($user);
        $first = $this->postJson('/api/mark_onboarding_seen')->assertOk()
            ->json('data.content.user.onboarding_seen_at');

        $this->postJson('/api/reset_records')->assertOk();
        $this->getJson('/api/get_init_user')->assertOk()
            ->assertJsonPath('data.content.user.onboarding_seen_at', $first);
    }

    /**
     * 도입 전 회원은 자동 안내에서 제외하고 도입 후 신규 회원은 미확인으로 생성한다.
     */
    public function test_migration_excludes_existing_users_and_supports_rollback(): void
    {
        $existing = User::factory()->create();
        $originalUpdatedAt = $existing->updated_at;
        $migration = require database_path('migrations/2026_12_30_000000_add_onboarding_seen_at_to_users_table.php');

        $migration->down();
        $this->assertFalse(Schema::hasColumn('users', 'onboarding_seen_at'));
        $this->travel(1)->hour();
        $migration->up();

        $this->assertNotNull($existing->fresh()->onboarding_seen_at);
        $this->assertTrue($existing->fresh()->updated_at->equalTo($originalUpdatedAt));
        $new = User::factory()->create();
        $this->assertNull($new->fresh()->onboarding_seen_at);
    }
}
