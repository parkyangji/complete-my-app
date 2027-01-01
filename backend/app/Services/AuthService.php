<?php

namespace App\Services;

use App\Support\Helper;
use App\Enums\AuthClientType;
use App\Enums\SocialAccountType;
use App\Enums\UserStatus;
use App\Exceptions\AppException;
use App\Models\DailyRecord;
use App\Models\RecordResetHistory;
use App\Models\SocialAccount;
use App\Models\User;
use App\Models\UserGoal;
use App\Models\UserGoalSet;
use Exception;
use Illuminate\Contracts\Session\Session;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use Laravel\Sanctum\PersonalAccessToken;
use RuntimeException;
use Throwable;

/** 
 * 2026.01.04 by yang 세션 방식으로 변경 (웹 환경에서 보안상 세션방식이 더 좋음)
 * Sanctum - 1) API 토큰 2) SPA 인증 (라라벨에 내장(built-in) 된 쿠키 기반의 세션 인증 서비스를 사용)
 * 
 * 토큰 발급 후 js 로컬스토리지 등 저장후 Authorization: Bearer로 전달시 보안상 위험이 있어 (XSS 노출 위험)
 * 토큰을 HttpOnly 쿠키로 내려도 Sanctum이 그 쿠키를 인증 토큰으로 자동 사용하진 않으므로(기본은 Bearer/세션만 인증) 401 같은 문제가 생길 수 있다.
 * 토큰 방식은 주로 앱 환경, 외부 API 제공시 채택
 * 
 * /sanctum/csrf-cookie은 sanctum이 제공하지만 세션 생성은 라라벨 내부에서 하고 Sanctum은 API에서도 web 미들웨어를 안전하게 거쳐 CSRF 토큰을 받을 수 있는 공식 엔드포인트를 제공해주는 것.
 * 최초 /sanctum/csrf-cookie 를 하면 쿠키 2개를 내려줌 => laravel_session (CSRF 토큰을 담은 세션ID, HttpOnly), XSRF-TOKEN (JS가 읽을 수 있음, 이 값을 헤더 X-XSRF-TOKEN으로 보내라고 만들어둔 것)
 * 브라우저가 쿠키 자동 전송 → auth:sanctum → 세션 검사 (정의되지 않은 쿠키는 읽을 수 없음.)
 */
class AuthService
{
    public function __construct(
        private DailyRecordManager $dailyRecordManager,
        private TemporaryAuthCodeService $temporaryAuthCodeService,
        private DailyRecordGoalService $dailyRecordGoalService
    ) {}

    /** 앱 최초 조회에서 사용자 정보와 현재 하루의 목표를 함께 반환한다. */
    public function get_login_user_daily_goals(?User $user): array
    {
        return [
            'user' => $user,
            'daily_goals' => $user
                ? $this->dailyRecordGoalService->get_current_daily_goals($user->id)
                : null,
        ];
    }

    /**
     * 가이드 완료·건너뛰기를 최초 한 번만 저장하고 최신 사용자 정보를 반환한다.
     */
    public function mark_onboarding_seen(User $user): User
    {
        return DB::transaction(function () use ($user) {
            $lockedUser = User::whereKey($user->id)->lockForUpdate()->firstOrFail();
            if (! $lockedUser->isActive()) {
                throw new AppException('탈퇴 처리 중인 계정입니다.', 403);
            }

            if ($lockedUser->onboarding_seen_at === null) {
                $lockedUser->forceFill(['onboarding_seen_at' => Helper::getNowDateTime()])->save();
            }

            return $user->refresh();
        });
    }

    /** 첫 단계 실패는 롤백한다. 접수 후 후속 작업 실패는 pending으로 응답한다. */
    public function withdraw(int $userId): bool
    {
        DB::transaction(function () use ($userId) {
            $user = User::whereKey($userId)->lockForUpdate()->firstOrFail();
            if (! $user->isActive()) {
                throw new AppException('이미 탈퇴 처리 중인 계정입니다.', 403);
            }

            // 설정 누락은 개인정보를 삭제하기 전에 확인한다. 비밀값은 응답/로그에 남기지 않는다.
            if (SocialAccount::where('user_id', $userId)->exists() && ! config('services.kakao.admin_key')) {
                throw new AppException('소셜 계정 탈퇴 설정을 확인해야 합니다. 잠시 후 다시 시도해 주세요.', 503);
            }

            // user_id와 관련된 모든 데이터 삭제
            // 단, user 테이블은 유지한다. 소셜 계정 연결 해제는 외부 API 호출이므로 탈퇴 접수 후 스케줄러에서 재시도하도록 한다.
            DB::table('password_reset_tokens')->where('username', $user->username)->delete();
            DailyRecord::where('user_id', $userId)->delete();
            UserGoal::where('user_id', $userId)->delete();
            UserGoalSet::where('user_id', $userId)->delete();
            RecordResetHistory::where('user_id', $userId)->delete();
            DB::table('temporary_auth_codes')->where('user_id', $userId)->delete();
            $user->tokens()->delete();
            DB::table('sessions')->where('user_id', $userId)->delete();

            // 기존 스키마에서 NULL을 허용하는 필드만 비운다.
            User::withoutTimestamps(fn () => $user->forceFill([
                'status' => UserStatus::WITHDRAWAL_PENDING,
                'withdrawal_at' => Helper::getNowDateTime(),
                'password' => null,
                'remember_token' => null,
                'phone' => null,
                'profile_url' => null,
                'created_at' => null,
                'updated_at' => null,
            ])->save());
            SocialAccount::where('user_id', $userId)->update(['created_at' => null, 'updated_at' => null]);
        });

        return $this->finish_withdrawal($userId);
    }

    /** API와 스케줄러에서 공통 호출한다. 이미 삭제된 사용자는 완료로 취급한다. */
    public function finish_withdrawal(int $userId): bool
    {
        try {
            return DB::transaction(function () use ($userId) {
                // 같은 사용자를 API와 스케줄러가 동시에 연결 해제하지 않도록 직렬화한다.
                $user = User::whereKey($userId)->lockForUpdate()->first();
                if (! $user) {
                    return true;
                }
                if ($user->status !== UserStatus::WITHDRAWAL_PENDING) {
                    return false;
                }

                foreach (SocialAccount::where('user_id', $userId)->get() as $account) {
                    if ($account->provider_name !== SocialAccountType::KAKAO) {
                        throw new RuntimeException('지원되지 않는 소셜 연결입니다.');
                    }
                    $adminKey = config('services.kakao.admin_key');
                    if (! $adminKey) {
                        throw new RuntimeException('카카오 연결 해제 설정이 없습니다.');
                    }

                    $response = Http::asForm()->acceptJson()->connectTimeout(3)->timeout(8)
                        ->withHeaders(['Authorization' => 'KakaoAK '.$adminKey])
                        ->post(config('services.kakao.unlink_uri'), [
                            'target_id_type' => 'user_id',
                            'target_id' => $account->provider_id,
                        ]);

                    $unlinked = $response->successful()
                        && (string) $response->json('id') === (string) $account->provider_id;
                    // 정확한 앱/회원번호로 요청한 -101만 이미 연결 해제된 상태로 인정한다.
                    $alreadyUnlinked = $response->status() === 400 && $response->json('code') === -101;
                    if (! $unlinked && ! $alreadyUnlinked) {
                        throw new RuntimeException('카카오 연결 해제를 완료하지 못했습니다.');
                    }
                }

                // 탈퇴 접수 직전 시작된 로그인 요청에서 인증정보가 뒤늦게 생성됐을 수도 있다.
                $user->tokens()->delete();
                DB::table('sessions')->where('user_id', $userId)->delete();
                DB::table('temporary_auth_codes')->where('user_id', $userId)->delete();
                $user->delete(); // social_accounts도 외래 키로 함께 삭제된다.

                return true;
            });
        } catch (Throwable $exception) {
            // 외부 응답/예외 메시지에는 인증정보가 포함될 수 있어 기록하지 않는다.
            Log::warning('회원 탈퇴 후속 처리를 재시도해야 합니다.', [
                'user_id' => $userId,
                'exception_type' => $exception::class,
            ]);

            return false;
        }
    }

    public function reset_records(int $userId): RecordResetHistory
    {
        return DB::transaction(function () use ($userId) {
            $this->dailyRecordManager->lock_user_for_record_write($userId);

            // 연결된 목표 스냅샷도 외래 키의 CASCADE로 함께 삭제한다.
            DailyRecord::where('user_id', $userId)->delete();
            UserGoal::where('user_id', $userId)->where('is_active', false)->delete();

            // 현재 활성 목표가 속한 묶음은 유지한다.
            UserGoalSet::where('user_id', $userId)
                ->whereDoesntHave('userGoals')
                ->delete();

            return RecordResetHistory::create([
                'user_id' => $userId,
                'completed_at' => Helper::getNowDateTime(),
            ]);
        });
    }

    public function register(array $data) {
        $user = User::create([
            // 'name' => $name,
            // 'email' => $email,
            'username' => $data['username'],
            'password'  => bcrypt($data['password']),
            'nickname' => $data['nickname'],
            'phone' => $data['phone'],
            'profile_url' => null, // 회원가입시는 null이 기본이고 추후 프로필 편집 가능
        ]);
        // $token = $user->createToken($name)->plainTextToken;
        return [
            'user' => $user,
            // 'token' => $token
        ];
    }

    public function usernameExists(string $username): bool
    {
        return User::where('username', $username)->exists();
    }
    
    public function login(array $data): ?User 
    {
        // $user = User::where('email', $email)->first();
        // if (!$user || !Hash::check($password, $user->password)) {
        //     return null;
        // }

        // Auth::attempt는 내부적으로 비밀번호 검증 + 세션 로그인 처리까지 해줌
        if (!Auth::attempt(['username' => $data['username'], 'password' => $data['password'], 'status' => UserStatus::ACTIVE->value], false)) {
            return null;
        }

        // return [
        //     // 'user' => $user,
        //     // 'token' => $user->createToken($user->name)->plainTextToken,
        // ];
        return Auth::user();
    }

    public function logout(User $user, ?Session $session): void {
        $accessToken = $user->currentAccessToken();
        if ($accessToken instanceof PersonalAccessToken) {
            $accessToken->delete();

            return;
        }

        Auth::guard('web')->logout();
        $session?->invalidate();
        $session?->regenerateToken();
    }

    public function get_my_page_summary(User $user) {
        $summary = [
            'day_ends_at' => $user->day_ends_at,
            'profile_url' => $user->profile_url
        ];
        return $summary;
    }

    public function set_user_day_ends_at(User $user, string $day_ends_at) {
        DB::transaction(function () use ($user, $day_ends_at) {
            $this->dailyRecordManager->lock_user_for_record_write($user->id);
            $user->day_ends_at = $day_ends_at;
            $user->save();
        });
    }

    public function update_profile(User $user, string $nickname): User
    {
        DB::transaction(function () use ($user, $nickname) {
            $this->dailyRecordManager->lock_user_for_record_write($user->id);
            $user->nickname = $nickname;
            $user->save();
        });

        return $user->refresh();
    }

    public function get_kakao_login_url(AuthClientType $clientType): string
    {
        $state = $this->temporaryAuthCodeService->createKakaoOAuthState($clientType);
        $query = http_build_query([
            'client_id' => config('services.kakao.rest_api_key'),
            'redirect_uri' => config('services.kakao.redirect_uri'),
            'response_type' => 'code',
            'state' => $state,
        ]);

        return rtrim(config('services.kakao.authorization_uri'), '?').'?'.$query;
    }

    /**
     * 취소되거나 유효하지 않은 브라우저 인증 요청은 기존 세션에 맞는 앱 화면으로 안내한다.
     */
    public function get_kakao_login_recovery_url(bool $cancelled = false): string
    {
        $frontendUrl = rtrim(config('app.web_frontend_url'), '/');
        /** @var User|null $user */
        $user = Auth::guard('web')->user();
        if ($user && $user->isActive()) {
            return $frontendUrl;
        }

        return $frontendUrl.'/login?oauth_error='.($cancelled ? 'cancelled' : 'retry');
    }

    public function complete_kakao_login(string $code, string $state, Session $session): string
    {
        $loginAttempt = $this->temporaryAuthCodeService->consumeKakaoOAuthState($state);
        $tokenData = $this->exchange_kakao_auth_Code($code);

        if (! $tokenData) {
            throw ValidationException::withMessages([
                'code' => ['카카오 인증 토큰을 발급받지 못했습니다. 다시 로그인해주세요.'],
            ]);
        }

        $user = $this->find_or_create_kakao_user($tokenData);

        if ($loginAttempt->client_type === AuthClientType::WEB) {
            Auth::guard('web')->login($user);
            $session->regenerate();

            return rtrim(config('app.web_frontend_url'), '/');
        }

        $oneTimeCode = $this->temporaryAuthCodeService->createMobileExchangeCode($user);
        $separator = str_contains(config('app.mobile_deep_link_url'), '?') ? '&' : '?';

        return config('app.mobile_deep_link_url').$separator.http_build_query(['code' => $oneTimeCode]);
    }

    public function exchange_kakao_auth_Code(string $code): ?array
    {
        if (!$code) {
            return null;
        }

        $response = Http::asForm()->post(config('services.kakao.request_token_uri'), [
            'grant_type' => 'authorization_code',
            'client_id' => config('services.kakao.rest_api_key'),
            'redirect_uri' => config('services.kakao.redirect_uri'),
            'code' => $code,
            'client_secret' => config('services.kakao.client_secret'),
        ]);

        if ($response->failed()) {
            return null;
        }

        return $response->json();
    }

    public function find_or_create_kakao_user(array $tokenData): User
    {
        $accessToken = $tokenData['access_token']; // 실제 인증 토큰
        if (!$accessToken) {
            throw new Exception('Access token is missing.');
        }
        // logger()->info("Kakao access token: {$accessToken} tokenData: " . json_encode($tokenData));

        $response = Http::withHeaders([
            'Authorization' => 'Bearer ' . $accessToken,
            'Content-Type' => 'application/x-www-form-urlencoded;charset=utf-8',
            'property' => ['kakao_account'],
        ])->get(config('services.kakao.user_info_uri'));

        if ($response->failed()) {
            throw new Exception('Failed to fetch user info from Kakao.');
        }

        $userInfo = $response->json();
        if (!$userInfo) {
            throw new Exception('Invalid user info received from Kakao.');
        }

        $kakaoUserId = $userInfo['id']; // 카카오 서비스 회원번호
        $userNickname = $userInfo['kakao_account']['profile']['nickname'] ?? '회원_' . Str::upper(Str::random(4));
        // $profile_image_url = $userInfo['kakao_account']['profile']['profile_image_url'] ?? url(config('app.default_profile_image_path'));
        $profile_image_url = url(config('app.default_profile_image_path'));

        $socialAccount = SocialAccount::where('provider_name', SocialAccountType::KAKAO)->where('provider_id', $kakaoUserId)->first();

        if (!$socialAccount) {
            // 소셜 계정이 없으면 새로 생성`
            $user = User::create([
                'username' => $kakaoUserId,
                'nickname' => $userNickname,
                'profile_url' => $profile_image_url,
                'password' => null, // 소셜 로그인은 비밀번호가 없을 수 있음
            ]);

            $socialAccount = SocialAccount::create([
                'user_id' => $user->id,
                'provider_name' => SocialAccountType::KAKAO,
                'provider_id' => $kakaoUserId,
            ]);
        } else {
            // 소셜 계정이 있으면 해당 사용자 가져오기
            $user = $socialAccount->user;
            if (! $user?->isActive()) {
                throw new AppException('탈퇴 처리 중인 계정입니다.', 403);
            }
        }

        return $user;
    }
}
