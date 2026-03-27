<?php

use App\Exceptions\ErrorHandler;
use App\Http\Middleware\Cors;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Request;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        // web: __DIR__.'/../routes/web.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
        // 💡 API 라우트 파일 경로 추가
        api: __DIR__.'/../routes/api.php',
    )
    ->withMiddleware(function (Middleware $middleware): void {
        //
        // CORS는 가능한 한 가장 먼저 타야 해. 특히 OPTIONS는 인증/라우팅/예외 처리 전에 CORS가 헤더를 붙여줘야 브라우저가 통과시켜.
        // $middleware->append(Cors::class);
        $middleware->prepend(Cors::class);
    })
    ->withExceptions(function (Exceptions $exceptions): void {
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
