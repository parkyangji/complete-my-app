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
        $field = $request->validated();
        $result = $this->authService->register($field['name'], $field['email'], $field['password']);

        return ApiResource::ok([
            'user' => new UserResource($result['user']),
            'token' => $result['token'],
        ]);  
    }
    public function login(AuthLoginRequest $request){
        $field = $request->validated();
        $result = $this->authService->login($field['email'], $field['password']);

        return $result
        ? ApiResource::ok([
            'user'  => new UserResource($result['user']),
            'token' => $result['token'],
        ], '로그인 성공하셨습니다.')
        : ApiResource::fail('아이디 또는 비밀번호가 틀렸습니다.');
    }

    public function logout(Request $request){
        $this->authService->logoutAllDevices($request->user());
        return ApiResource::ok(null, '로그아웃 되었습니다.');
    }
}
