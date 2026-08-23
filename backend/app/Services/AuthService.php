<?php

namespace App\Services;

use App\Models\User;
use Illuminate\Support\Facades\Auth;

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

    public function register(array $data) {
        $user = User::create([
            // 'name' => $name,
            // 'email' => $email,
            'username' => $data['username'],
            'password'  => bcrypt($data['password']),
            'phone' => $data['phone'],
            'nickname' => $data['nickname']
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
        if (!Auth::attempt(['username' => $data['username'], 'password' => $data['password']], false)) {
            return null;
        }

        // return [
        //     // 'user' => $user,
        //     // 'token' => $user->createToken($user->name)->plainTextToken,
        // ];
        return Auth::user();
    }

    public function logout() {
        // $user->tokens()->delete();
        // Auth::logout();
        Auth::guard('web')->logout();
    }

    public function get_my_page_summary(User $user) {
        $summary = [
            'day_ends_at' => $user->day_ends_at,
        ];
        return $summary;
    }

    public function set_user_day_ends_at(User $user, string $day_ends_at) {
        $user->day_ends_at = $day_ends_at;
        $user->save();
    }
}
