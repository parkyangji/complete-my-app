<?php

namespace Tests\Feature;

use App\Enums\AuthClientType;
use App\Enums\TemporaryAuthCodePurpose;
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
