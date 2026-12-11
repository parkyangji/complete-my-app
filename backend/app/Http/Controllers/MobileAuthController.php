<?php

namespace App\Http\Controllers;

use App\Http\Resources\ApiResource;
use App\Http\Resources\UserResource;
use App\Services\TemporaryAuthCodeService;
use Illuminate\Http\Request;
use Illuminate\Routing\Controller;

/**
 * capacitor에 의한 앱 로그인 관련
 */
class MobileAuthController extends Controller
{
    public function __construct(
        private TemporaryAuthCodeService $temporaryAuthCodeService
    ) {}

    public function exchange(Request $request)
    {
        $fields = $request->validate([
            'code' => ['required', 'string', 'size:64'],
        ]);

        [$user, $token] = $this->temporaryAuthCodeService->exchangeMobileToken($fields['code']);

        return ApiResource::ok([
            'token' => $token,
            'user' => new UserResource($user),
        ], '로그인이 완료되었습니다.');
    }
}
