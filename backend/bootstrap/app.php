<?php

use App\Exceptions\ErrorHandler;
use App\Http\Middleware\Cors;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        // web: __DIR__.'/../routes/web.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
        // 💡 API 라우트 파일 경로 추가
        api: __DIR__.'/../routes/api.php',
    )
    ->withMiddleware(function (Middleware $middleware): void {
        $middleware->statefulApi(); // API 요청에서도 웹의 쿠키·세션 로그인을 사용할 수 있도록 Sanctum 미들웨어를 활성화합니다. 웹 세션 쿠키, 모바일 앱	Authorization: Bearer 토큰

        /**
         * app/Http/Middleware/* : 미들웨어 클래스 정의하는 곳
         * bootstrap/app.php -> withMiddleware() : 미들웨어를 실제로 등록하는 곳
         *
         * Request -> 등록된 middleware 실행 (withMiddleware) -> controller 실행 -> Response
         */
        // CORS는 가능한 한 가장 먼저 타야 해. 특히 OPTIONS는 인증/라우팅/예외 처리 전에 CORS가 헤더를 붙여줘야 브라우저가 통과시켜.
        // $middleware->append(Cors::class);
        $middleware->prepend(Cors::class);
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        $exceptions->context(fn (Throwable $e) => ErrorHandler::logContext($e, request()));

        // 에러 핸들러 등록
        // $exceptions->render(function (Throwable $e, Request $request) {
        //     $handler = new ErrorHandler($request->container);
        //     return $handler->render($request, $e);
        // });
        $exceptions->render(function (Throwable $e, $request) {
            // 브라우저 접속(HTML 페이지)인지, Postman/App 등을 통한 API 요청인지를 구분합니다.
            if ($request->expectsJson()) {
                return ErrorHandler::handleApiError($e, $request);
            }
        });
    })->create();
