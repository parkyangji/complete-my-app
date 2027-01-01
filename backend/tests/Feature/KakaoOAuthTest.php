<?php

namespace Tests\Feature;

use App\Enums\AuthClientType;
use App\Enums\TemporaryAuthCodePurpose;
use App\Enums\UserStatus;
use App\Models\TemporaryAuthCode;
use App\Models\User;
use App\Services\TemporaryAuthCodeService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Http;
use Laravel\Sanctum\PersonalAccessToken;
use RuntimeException;
use Tests\TestCase;

class KakaoOAuthTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        config()->set('services.kakao.rest_api_key', 'test-rest-api-key');
        config()->set('services.kakao.client_secret', 'test-client-secret');
        config()->set('services.kakao.redirect_uri', 'http://localhost/api/oauth/kakao/redirect');
        config()->set('app.web_frontend_url', 'http://localhost:5173');
        config()->set('app.mobile_deep_link_url', 'com.complete.myapp://oauth/kakao/complete');
    }

    public function test_mobile_login_start_stores_hashed_oauth_state(): void
    {
        $response = $this->get('/api/oauth/kakao/start?client=mobile');

        $response->assertRedirect();
        $query = $this->redirectQuery($response->headers->get('Location'));

        $this->assertSame('test-rest-api-key', $query['client_id']);
        $this->assertArrayHasKey('state', $query);
        $this->assertSame(64, strlen($query['state']));
        $this->assertDatabaseHas('temporary_auth_codes', [
            'purpose' => TemporaryAuthCodePurpose::KAKAO_OAUTH_STATE->value,
            'token_hash' => hash('sha256', $query['state']),
            'client_type' => AuthClientType::MOBILE->value,
            'consumed_at' => null,
        ]);
        $this->assertDatabaseMissing('temporary_auth_codes', [
            'token_hash' => $query['state'],
        ]);
    }

    public function test_web_callback_logs_user_in_and_redirects_to_web(): void
    {
        $state = app(TemporaryAuthCodeService::class)
            ->createKakaoOAuthState(AuthClientType::WEB);
        $this->fakeKakaoResponses();

        $response = $this->get('/api/oauth/kakao/redirect?'.http_build_query([
            'code' => 'authorization-code',
            'state' => $state,
        ]));

        $response->assertRedirect('http://localhost:5173');
        $this->assertTrue(Auth::guard('web')->check());
        $this->assertDatabaseHas('users', ['username' => '123456789']);
        $this->assertDatabaseHas('temporary_auth_codes', [
            'purpose' => TemporaryAuthCodePurpose::KAKAO_OAUTH_STATE->value,
            'token_hash' => hash('sha256', $state),
        ]);
        $this->assertNotNull(
            TemporaryAuthCode::query()->where('token_hash', hash('sha256', $state))->value('consumed_at')
        );
    }

    /**
     * 브라우저가 사용한 콜백을 재방문해도 토큰을 재교환하거나 로그인 계정을 바꾸지 않는다.
     */
    public function test_replayed_browser_callback_returns_to_app_without_reusing_state(): void
    {
        $state = app(TemporaryAuthCodeService::class)->createKakaoOAuthState(AuthClientType::WEB);
        $this->fakeKakaoResponses();
        $url = '/api/oauth/kakao/redirect?'.http_build_query(['code' => 'authorization-code', 'state' => $state]);

        $this->get($url)->assertRedirect('http://localhost:5173');
        $userId = Auth::guard('web')->id();
        $this->get($url)->assertRedirect('http://localhost:5173');

        $this->assertSame($userId, Auth::guard('web')->id());
        $this->assertDatabaseCount('users', 1);
        $this->assertDatabaseCount('personal_access_tokens', 0);
        Http::assertSentCount(2);
    }

    /**
     * 세션이 없는 사용자의 소진된 콜백은 로그인 화면으로 안내하며 인증하지 않는다.
     */
    public function test_consumed_browser_callback_without_session_requires_new_login(): void
    {
        $service = app(TemporaryAuthCodeService::class);
        $state = $service->createKakaoOAuthState(AuthClientType::WEB);
        $service->consumeKakaoOAuthState($state);
        Http::fake();

        $this->get('/api/oauth/kakao/redirect?'.http_build_query([
            'code' => 'reused-code', 'state' => $state,
        ]))->assertRedirect('http://localhost:5173/login?oauth_error=retry');

        $this->assertGuest();
        $this->assertDatabaseCount('users', 0);
        Http::assertNothingSent();
    }

    /**
     * 만료된 브라우저 인증 요청도 재로그인 화면으로 안내하며 외부 토큰 교환을 하지 않는다.
     */
    public function test_expired_browser_callback_requires_new_login(): void
    {
        $state = app(TemporaryAuthCodeService::class)->createKakaoOAuthState(AuthClientType::WEB);
        $this->travel(6)->minutes();
        Http::fake();

        $this->get('/api/oauth/kakao/redirect?'.http_build_query([
            'code' => 'expired-code', 'state' => $state,
        ]))->assertRedirect('http://localhost:5173/login?oauth_error=retry');

        $this->assertGuest();
        Http::assertNothingSent();
    }

    /**
     * 세션이 있는 사용자가 카카오 화면에서 취소하면 현재 계정을 유지하고 앱으로 돌아간다.
     */
    public function test_browser_cancellation_with_active_session_returns_to_app(): void
    {
        $user = User::factory()->create();
        Http::fake();

        $this->actingAs($user)->get('/api/oauth/kakao/redirect?error=access_denied')
            ->assertRedirect('http://localhost:5173');

        $this->assertAuthenticatedAs($user);
        Http::assertNothingSent();
    }

    /**
     * 세션 없이 취소한 브라우저 요청은 로그인 화면에서 취소 사실을 안내한다.
     */
    public function test_browser_cancellation_without_session_returns_to_login(): void
    {
        Http::fake();

        $this->get('/api/oauth/kakao/redirect?error=access_denied')
            ->assertRedirect('http://localhost:5173/login?oauth_error=cancelled');

        $this->assertGuest();
        Http::assertNothingSent();
    }

    /**
     * 탈퇴 대기 세션은 유효한 로그인으로 취급하지 않고 재로그인 화면으로 안내한다.
     */
    public function test_pending_session_is_not_treated_as_authenticated_recovery(): void
    {
        $user = User::factory()->create(['status' => UserStatus::WITHDRAWAL_PENDING]);
        Http::fake();

        $this->actingAs($user)->get('/api/oauth/kakao/redirect?error=access_denied')
            ->assertRedirect('http://localhost:5173/login?oauth_error=cancelled');

        Http::assertNothingSent();
    }

    /**
     * 누락된 콜백 필드의 브라우저 검증 오류가 이전 카카오 주소로 다시 리다이렉트되지 않는다.
     */
    public function test_malformed_browser_callback_returns_to_login(): void
    {
        Http::fake();

        $this->get('/api/oauth/kakao/redirect?state=short')
            ->assertRedirect('http://localhost:5173/login?oauth_error=retry');

        $this->assertGuest();
        Http::assertNothingSent();
    }

    /**
     * JSON 호출자는 기존 취소 오류 계약을 유지한다.
     */
    public function test_json_cancellation_preserves_bad_request_response(): void
    {
        $this->getJson('/api/oauth/kakao/redirect?error=access_denied')
            ->assertBadRequest()->assertJsonPath('data.success', false);
    }

    /**
     * 기존 세션이 있어도 새로 발급한 정상 인증 요청은 실제 카카오 계정으로 로그인한다.
     */
    public function test_valid_new_callback_is_processed_even_with_existing_session(): void
    {
        $user = User::factory()->create();
        $state = app(TemporaryAuthCodeService::class)->createKakaoOAuthState(AuthClientType::WEB);
        $this->fakeKakaoResponses();

        $this->actingAs($user)->get('/api/oauth/kakao/redirect?'.http_build_query([
            'code' => 'new-authorization-code', 'state' => $state,
        ]))->assertRedirect('http://localhost:5173');

        $this->assertSame('123456789', (string) Auth::guard('web')->user()->username);
        Http::assertSentCount(2);
    }

    public function test_mobile_callback_creates_one_time_code_that_can_be_exchanged_once(): void
    {
        $state = app(TemporaryAuthCodeService::class)
            ->createKakaoOAuthState(AuthClientType::MOBILE);
        $this->fakeKakaoResponses();

        $callbackResponse = $this->get('/api/oauth/kakao/redirect?'.http_build_query([
            'code' => 'authorization-code',
            'state' => $state,
        ]));

        $callbackResponse->assertRedirect();
        $redirectUrl = $callbackResponse->headers->get('Location');
        $this->assertStringStartsWith('com.complete.myapp://oauth/kakao/complete?', $redirectUrl);
        $oneTimeCode = $this->redirectQuery($redirectUrl)['code'];

        $this->assertDatabaseHas('temporary_auth_codes', [
            'purpose' => TemporaryAuthCodePurpose::MOBILE_TOKEN_EXCHANGE->value,
            'token_hash' => hash('sha256', $oneTimeCode),
            'client_type' => AuthClientType::MOBILE->value,
            'consumed_at' => null,
        ]);

        $exchangeResponse = $this->postJson('/api/oauth/mobile/exchange', [
            'code' => $oneTimeCode,
            'device_name' => 'iPhone Simulator',
        ]);

        $exchangeResponse
            ->assertOk()
            ->assertJsonPath('data.success', true)
            ->assertJsonPath('data.content.user.username', '123456789');

        $token = $exchangeResponse->json('data.content.token');
        $this->assertIsString($token);
        $this->assertDatabaseCount('personal_access_tokens', 1);

        $this->withToken($token)
            ->getJson('/api/get_my_page_summary')
            ->assertOk();

        $this->withToken($token)
            ->postJson('/api/logout')
            ->assertOk();
        $this->assertDatabaseCount('personal_access_tokens', 0);

        $this->postJson('/api/oauth/mobile/exchange', [
            'code' => $oneTimeCode,
            'device_name' => 'iPhone Simulator',
        ])->assertUnprocessable();
    }

    public function test_token_creation_failure_rolls_back_code_consumption_and_allows_retry(): void
    {
        $user = User::factory()->create();
        $oneTimeCode = app(TemporaryAuthCodeService::class)
            ->createMobileExchangeCode($user);
        $failTokenCreation = true;

        PersonalAccessToken::created(function () use (&$failTokenCreation) {
            if ($failTokenCreation) {
                throw new RuntimeException('테스트용 토큰 발급 실패');
            }
        });

        $fields = ['code' => $oneTimeCode, 'device_name' => 'iPhone Simulator'];

        $this->postJson('/api/oauth/mobile/exchange', $fields)->assertStatus(500);

        $this->assertDatabaseHas('temporary_auth_codes', [
            'token_hash' => hash('sha256', $oneTimeCode),
            'consumed_at' => null,
        ]);
        $this->assertDatabaseCount('personal_access_tokens', 0);

        $failTokenCreation = false;
        $this->postJson('/api/oauth/mobile/exchange', $fields)
            ->assertOk()
            ->assertJsonPath('data.success', true);
        $this->assertDatabaseCount('personal_access_tokens', 1);

        $this->postJson('/api/oauth/mobile/exchange', $fields)->assertUnprocessable();
        $this->assertDatabaseCount('personal_access_tokens', 1);
    }

    public function test_expired_mobile_exchange_code_is_rejected(): void
    {
        $user = User::factory()->create();
        $oneTimeCode = app(TemporaryAuthCodeService::class)
            ->createMobileExchangeCode($user);

        TemporaryAuthCode::query()
            ->where('token_hash', hash('sha256', $oneTimeCode))
            ->update(['expires_at' => now()->subSecond()]);

        $this->postJson('/api/oauth/mobile/exchange', [
            'code' => $oneTimeCode,
            'device_name' => 'iPhone Simulator',
        ])->assertUnprocessable();

        $this->assertDatabaseCount('personal_access_tokens', 0);
    }

    public function test_expired_or_unknown_oauth_state_is_rejected(): void
    {
        $this->fakeKakaoResponses();

        $this->getJson('/api/oauth/kakao/redirect?'.http_build_query([
            'code' => 'authorization-code',
            'state' => str_repeat('a', 64),
        ]))->assertUnprocessable();
    }

    private function fakeKakaoResponses(): void
    {
        Http::fake([
            'https://kauth.kakao.com/oauth/token' => Http::response([
                'access_token' => 'kakao-access-token',
            ]),
            'https://kapi.kakao.com/v2/user/me' => Http::response([
                'id' => 123456789,
                'kakao_account' => [
                    'profile' => [
                        'nickname' => '카카오 사용자',
                        'profile_image_url' => 'https://example.com/profile.png',
                    ],
                ],
            ]),
        ]);
    }

    /** @return array<string, string> */
    private function redirectQuery(string $url): array
    {
        parse_str((string) parse_url($url, PHP_URL_QUERY), $query);

        return $query;
    }
}
