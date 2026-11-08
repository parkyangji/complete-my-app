<?php

namespace App\Http\Controllers;

use App\Http\Resources\ApiResource;
use App\Http\Resources\UserResource;
use App\Services\TemporaryAuthCodeService;
use Illuminate\Http\Request;
use Illuminate\Routing\Controller;
use Illuminate\Support\Facades\DB;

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

        [$user, $token] = DB::transaction(function () use ($fields) {
            $user = $this->temporaryAuthCodeService->consumeMobileExchangeCode($fields['code']);
            $token = $user->createToken('mobile-app', ['app'])->plainTextToken; // 토큰이름 , 권한스코프 (app은 Sanctum의 특별한 예약어가 아니라 프로젝트에서 정한 권한 이름입니다.)

            return [$user, $token];
        });

        return ApiResource::ok([
            'token' => $token,
            'user' => new UserResource($user),
        ], '로그인이 완료되었습니다.');
    }
}
