<?php

namespace App\Http\Middleware;

use App\Http\Resources\ApiResource;
use Closure;
use Illuminate\Http\Request;

class EnsureActiveUser
{
    public function handle(Request $request, Closure $next)
    {
        $user = $request->user('sanctum');

        if ($user && ! $user->isActive()) {
            return ApiResource::fail('탈퇴 처리 중인 계정입니다.', 403);
        }

        return $next($request);
    }
}
