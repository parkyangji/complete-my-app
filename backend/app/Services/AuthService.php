<?php

namespace App\Services;

use App\Models\User;
use Illuminate\Support\Facades\Hash;

class AuthService
{

    public function register(string $name, string $email, string $password){
        $user = User::create([
            'name' => $name,
            'email' => $email,
            'password'  => bcrypt($password)
        ]);
        // $token = $user->createToken('register')->plainTextToken,
        $token = $user->createToken($name)->plainTextToken;
        return [
            'user' => $user,
            'token' => $token
        ];
    }
    
    public function login(string $email, string $password): ?array // array $field로 XX Auth 같은 핵심 도메인에서는 지금처럼 명시적으로 넘기는 게 더 좋다. 
    {
        $user = User::where('email', $email)->first();

        if (!$user || !Hash::check($password, $user->password)) {
            return null;
        }

        return [
            'user' => $user,
            'token' => $user->createToken($user->name)->plainTextToken,
        ];
    }


    /**
     * 특정 유저의 모든 토큰을 삭제하여 모든 기기에서 로그아웃 처리
     * TODO : 유저의 현재 기기만 삭제하려고 했으나 아직 개발단계라 로그인된 유저의 모든 기기를 초기화 하는 걸로 대체. 현업에서는 기기정보를 받아 특정 기기만 삭제하거나 스케쥴러로 토큰을 청소하는 방식을 주로 사용한다고 한다.
     */
    public function logoutAllDevices(User $user): void
    {
        // 파라미터로 받은 유저 객체의 토큰만 삭제
        $user->tokens()->delete();
    }

    /**
     * 현재 사용 중인 기기의 토큰만 삭제
     */
    public function logoutCurrentDevice(User $user): void
    {
        /** @var \Laravel\Sanctum\PersonalAccessToken $token */
        $token = $user->currentAccessToken();
        $token?->delete();
    }
}