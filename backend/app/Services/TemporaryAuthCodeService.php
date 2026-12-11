<?php

namespace App\Services;

use App\Support\Helper;
use App\Enums\AuthClientType;
use App\Enums\TemporaryAuthCodePurpose;
use App\Models\TemporaryAuthCode;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class TemporaryAuthCodeService
{
    public function __construct(private DailyRecordManager $dailyRecordManager) {}

    /**
     * 모바일 인증 코드 소비와 토큰 발급을 하나의 트랜잭션으로 처리한다.
     *
     * @return array{0: User, 1: string}
     */
    public function exchangeMobileToken(string $code): array
    {
        return DB::transaction(function () use ($code) {
            $user = $this->consumeMobileExchangeCode($code);
            $this->dailyRecordManager->lock_user_for_record_write($user->id);
            $token = $user->createToken('mobile-app', ['app'])->plainTextToken;

            return [$user, $token];
        });
    }

    /**
     * 임시 인증 코드 생성
     */
    public function createKakaoOAuthState(AuthClientType $clientType): string
    {
        return $this->create(
            TemporaryAuthCodePurpose::KAKAO_OAUTH_STATE,
            $clientType,
            Helper::getNowDateTime()->addMinutes(5)
        );
    }

    /**
     * 임시 인증 코드 사용
     */
    public function consumeKakaoOAuthState(string $state): TemporaryAuthCode
    {
        return $this->consume(
            TemporaryAuthCodePurpose::KAKAO_OAUTH_STATE,
            $state
        );
    }

    /**
     * 모바일 앱용 임시 인증 코드 생성
     */
    public function createMobileExchangeCode(User $user): string
    {
        return $this->create(
            TemporaryAuthCodePurpose::MOBILE_TOKEN_EXCHANGE,
            AuthClientType::MOBILE,
            Helper::getNowDateTime()->addMinutes(2),
            $user
        );
    }

    /**
     * 모바일 앱용 임시 인증 코드 사용
     */
    public function consumeMobileExchangeCode(string $code): User
    {
        $temporaryAuthCode = $this->consume(
            TemporaryAuthCodePurpose::MOBILE_TOKEN_EXCHANGE,
            $code
        );

        $user = $temporaryAuthCode->user;

        if (! $user) {
            throw ValidationException::withMessages([
                'code' => ['로그인 사용자를 찾을 수 없습니다. 다시 로그인해주세요.'],
            ]);
        }

        return $user;
    }

    /**
     * 인증 코드 db 저장
     * @param TemporaryAuthCodePurpose $purpose
     * @param mixed $clientType
     * @param \DateTimeInterface $expiresAt
     * @param mixed $user
     * @return string
     */
    private function create(TemporaryAuthCodePurpose $purpose, ?AuthClientType $clientType, \DateTimeInterface $expiresAt, ?User $user = null): string {
        $plainCode = bin2hex(random_bytes(32));

        TemporaryAuthCode::create([
            'purpose' => $purpose,
            'token_hash' => $this->hash($plainCode),
            'client_type' => $clientType,
            'user_id' => $user?->id,
            'expires_at' => $expiresAt,
        ]);

        return $plainCode;
    }

    /**
     * 인증 코드 소모
     * @param TemporaryAuthCodePurpose $purpose
     * @param string $plainCode
     * @return mixed|TReturn
     */
    private function consume(TemporaryAuthCodePurpose $purpose, string $plainCode): TemporaryAuthCode {
        return DB::transaction(function () use ($purpose, $plainCode) {
            $temporaryAuthCode = TemporaryAuthCode::query()
                ->where('purpose', $purpose->value)
                ->where('token_hash', $this->hash($plainCode))
                ->lockForUpdate()
                ->first();

            if (! $temporaryAuthCode || $temporaryAuthCode->isExpired() || $temporaryAuthCode->isConsumed()) {
                throw ValidationException::withMessages([
                    'code' => ['인증 코드가 유효하지 않거나 만료되었습니다. 다시 로그인해주세요.'],
                ]);
            }

            $temporaryAuthCode->forceFill([
                'consumed_at' => Helper::getNowDateTime(),
            ])->save();

            return $temporaryAuthCode->fresh();
        });
    }

    private function hash(string $plainCode): string
    {
        return hash('sha256', $plainCode);
    }
}
