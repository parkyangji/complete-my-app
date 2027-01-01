<?php

namespace App\Http\Controllers;

use App\Enums\AuthClientType;
use App\Http\Resources\ApiResource;
use App\Services\AuthService;
use Illuminate\Http\Request;
use Illuminate\Routing\Controller;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

/**
 * 카카오 로그인 관련 컨트롤러
 */
class KakaoAuthController extends Controller
{
    public function __construct(
        private AuthService $authService
    ) {}

    public function start(Request $request)
    {
        $fields = $request->validate([
            'client' => ['required', Rule::enum(AuthClientType::class)],
        ]);

        $clientType = AuthClientType::from($fields['client']);
        $redirectUrl = $this->authService->get_kakao_login_url($clientType);

        return redirect()->away($redirectUrl);
    }

    /**
     * 콜백을 검증하고 브라우저의 취소·만료·재사용 요청은 앱으로 안내하되 JSON 오류는 유지한다.
     */
    public function redirect(Request $request)
    {
        if ($request->filled('error')) {
            return $request->expectsJson()
                ? ApiResource::fail('카카오 로그인이 취소되었거나 실패했습니다.', 400)
                : redirect()->away($this->authService->get_kakao_login_recovery_url(true));
        }

        try {
            $fields = $request->validate([
                'code' => ['required', 'string'],
                'state' => ['required', 'string', 'size:64'],
            ]);

            $redirectUrl = $this->authService->complete_kakao_login(
                $fields['code'],
                $fields['state'],
                $request->session()
            );
        } catch (ValidationException $exception) {
            if ($request->expectsJson()) {
                throw $exception;
            }

            return redirect()->away($this->authService->get_kakao_login_recovery_url());
        }

        return redirect()->away($redirectUrl);
    }
}
