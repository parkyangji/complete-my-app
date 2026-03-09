<?php

namespace App\Http\Controllers;

use App\Http\Requests\AuthLoginRequest;
use App\Http\Requests\AuthRegisterRequest;
use App\Http\Resources\ApiResource;
use App\Http\Resources\UserResource;
use App\Services\AuthService;
use Illuminate\Http\Request;

class AuthController extends Controller
{
    public function __construct(
        protected AuthService $authService
    ) {}

    public function register(AuthRegisterRequest $request) {
        $fields = $request->validated();
        $result = $this->authService->register($fields);

        return ApiResource::ok([
            'user' => new UserResource($result['user']),
            // 'token' => $result['token'],
        ]);  
    }
    public function login(AuthLoginRequest $request){
        $fields = $request->validated();
        $user = $this->authService->login($fields);

        if (!$user) {
            return ApiResource::fail('아이디 또는 비밀번호가 틀렸습니다.');
        }

        // 🔐 세션 재발급(중요) - 세션 고정(Session Fixation) 공격 방지
        $request->session()->regenerate(); // 인증된 laravel_session가 전달됨.

        return ApiResource::ok([
            'user' => new UserResource($user),
            // 'token' => $result['token'],
        ], '로그인 성공하셨습니다.');
    }

    public function logout(Request $request){
        // $this->authService->logoutAllDevices($request->user());
        $this->authService->logout();

        // 🔐 세션 파기 + CSRF 토큰 재생성(중요)
        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return ApiResource::ok(null, '로그아웃 되었습니다.');
    }
}
