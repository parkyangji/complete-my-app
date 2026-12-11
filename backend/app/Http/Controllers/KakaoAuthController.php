<?php

namespace App\Http\Controllers;

use App\Enums\AuthClientType;
use App\Http\Resources\ApiResource;
use App\Services\AuthService;
use Illuminate\Http\Request;
use Illuminate\Routing\Controller;
use Illuminate\Validation\Rule;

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

    public function redirect(Request $request)
    {
        if ($request->filled('error')) {
            return ApiResource::fail('카카오 로그인이 취소되었거나 실패했습니다.', 400);
        }

        $fields = $request->validate([
            'code' => ['required', 'string'],
            'state' => ['required', 'string', 'size:64'],
        ]);

        $redirectUrl = $this->authService->complete_kakao_login(
            $fields['code'],
            $fields['state'],
            $request->session()
        );

        return redirect()->away($redirectUrl);
    }
}
