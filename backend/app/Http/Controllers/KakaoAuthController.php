<?php

namespace App\Http\Controllers;

use App\Enums\AuthClientType;
use App\Http\Resources\ApiResource;
use App\Services\AuthService;
use App\Services\TemporaryAuthCodeService;
use Illuminate\Http\Request;
use Illuminate\Routing\Controller;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

/**
 * 카카오 로그인 관련 컨트롤러
 */
class KakaoAuthController extends Controller
{
    public function __construct(
        private AuthService $authService,
        private TemporaryAuthCodeService $temporaryAuthCodeService
    ) {}

    public function start(Request $request)
    {
        $fields = $request->validate([
            'client' => ['required', Rule::enum(AuthClientType::class)],
        ]);

        $clientType = AuthClientType::from($fields['client']);
        $state = $this->temporaryAuthCodeService->createKakaoOAuthState($clientType);

        $query = http_build_query([
            'client_id' => config('services.kakao.rest_api_key'),
            'redirect_uri' => config('services.kakao.redirect_uri'),
            'response_type' => 'code',
            'state' => $state,
        ]);

        return redirect()->away(
            rtrim(config('services.kakao.authorization_uri'), '?').'?'.$query
        );
    }

    public function redirect(Request $request)
    {
        if ($request->filled('error')) {
            return ApiResource::fail('카카오 로그인이 취소되었거나 실패했습니다.', 400);
        }

        $fields = $request->validate([
            'code' => ['required', 'string'],
            'state' => ['required', 'string', 'size:64'],
        ]);

        $loginAttempt = $this->temporaryAuthCodeService->consumeKakaoOAuthState($fields['state']);
        $tokenData = $this->authService->exchange_kakao_auth_Code($fields['code']);

        if (! $tokenData) {
            throw ValidationException::withMessages([
                'code' => ['카카오 인증 토큰을 발급받지 못했습니다. 다시 로그인해주세요.'],
            ]);
        }

        $user = $this->authService->find_or_create_kakao_user($tokenData);

        if ($loginAttempt->client_type === AuthClientType::WEB) {
            Auth::guard('web')->login($user);
            $request->session()->regenerate();

            return redirect()->away(rtrim(config('app.web_frontend_url'), '/'));
        }

        $oneTimeCode = $this->temporaryAuthCodeService->createMobileExchangeCode($user);
        $separator = str_contains(config('app.mobile_deep_link_url'), '?') ? '&' : '?';

        return redirect()->away(
            config('app.mobile_deep_link_url').$separator.http_build_query(['code' => $oneTimeCode])
        );
    }
}
