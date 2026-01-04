<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class Cors
{
/**
     * 프론트엔드 URL을 환경 변수에서 가져오거나 기본값을 사용합니다.
     */
    protected function getAllowedOrigins()
    {
        // .env 파일의 FRONTEND_URL 변수를 사용합니다.
        // 예를 들어, http://localhost:5173
        return env('FRONTEND_URL', 'http://localhost:5173');
    }

    /**
     * 들어오는 요청을 처리합니다.
     *
     * @param  \Closure(\Illuminate\Http\Request): (\Symfony\Component\HttpFoundation\Response)  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        // $allowedOrigin = '*';
        $allowedOrigin = $this->getAllowedOrigins();
        $allowHeaders = 'Content-Type, Authorization, X-Requested-With, X-XSRF-TOKEN';

        // 2. OPTIONS (Preflight) 요청 처리
        // 프리플라이트 OPTIONS는 라우트가 없으면 $next()에서 이미 404/예외로 떨어질 수 있어. ===> 무조건 next전에 처리
        if ($request->isMethod('OPTIONS')) {
            // OPTIONS 요청일 경우 즉시 200 OK 응답을 반환합니다.
            return response('OK', 200)
                ->header('Access-Control-Allow-Origin', $allowedOrigin)
                ->header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS')
                ->header('Access-Control-Allow-Headers', $allowHeaders)
                ->header('Access-Control-Allow-Credentials', 'true');
        }
        
        $response = $next($request);

        // 1. 모든 응답에 CORS 헤더를 추가합니다.
        $response->headers->set('Access-Control-Allow-Origin', $allowedOrigin);
        $response->headers->set('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
        $response->headers->set('Access-Control-Allow-Headers', $allowHeaders);
        
        // Sanctum 등 쿠키/세션 인증을 사용하는 SPA의 경우 필수
        $response->headers->set('Access-Control-Allow-Credentials', 'true');

        return $response;
    }
}
