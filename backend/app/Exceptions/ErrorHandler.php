<?php

namespace App\Exceptions;

use App\Http\Resources\ApiResource;
use Illuminate\Auth\Access\AuthorizationException;
use Illuminate\Auth\AuthenticationException;
use Illuminate\Database\Eloquent\ModelNotFoundException;
use Illuminate\Foundation\Exceptions\Handler;
use Illuminate\Support\Facades\Log;
use Illuminate\Validation\ValidationException;
use Symfony\Component\HttpKernel\Exception\HttpExceptionInterface;

use Throwable;

/** TODO : 추후 에러 코드에 대한 대응을 구체화 시킬 필요가 있다.
 * 1. 예외 매핑 표준(HTTP/status/message) 문서화
 * 2. code 추가고려 - 프론트에 넘겨 분기용으로 사용 (VALIDATION_FAILED, AUTH_UNAUTHENTICATED, NOT_FOUND, INTERNAL_ERROR 등)
 * 3. trace_id 추가 고려 - Handler 응답에 trace_id 포함시키면 운영 대응이 쉬움
 * 4. 서비스에서 커스텀 예외를 던지고 Handler가 통일 처리하는 쪽이 유지보수에 유리
 */
// class ErrorHandler extends Handler
class ErrorHandler
{
    // 1. API 요청(Postman, 앱, JS fetch 등)인 경우 --> app.php에서 정의
    public static function handleApiError(Throwable $e, $request)
    {
        /*
        if ($e instanceof ValidationException) {
            Log::debug('handleApiError - ', $e->errors());

            // 1. $e->getMessage()를 사용하면 FormRequest에서 정의한 메시지가 우선적으로 잡힙니다.
            // 2. 만약 상세 에러 배열 전체가 필요하면 세 번째 인자로 $e->errors()를 넘깁니다.
            return ApiResource::fail('올바른 형식이 아닙니다.', 422, $e->errors());
        }
        // ... 나머지 match 문이나 if 문 로직들
        */
        if ($e instanceof AppException) {
            Log::debug('handleApiError - AppException', ['errors' => $e->errors()]);
            
            return ApiResource::fail($e->getMessage(), $e->status(), $e->errors());
        }

        $debug = (bool) config('app.debug');

        $message = $debug && $e->getMessage()
            ? $e->getMessage()
            : '서버 오류가 발생했습니다.';

        if ($e instanceof ValidationException) {
            return ApiResource::fail($message, 422, $e->errors());
        }

        if ($e instanceof AuthenticationException) {
            return ApiResource::fail($message, 401);
        }

        if ($e instanceof AuthorizationException) {
            return ApiResource::fail($message, 403);
        }

        if ($e instanceof ModelNotFoundException) {
            return ApiResource::fail($message, 404);
        }

        return ApiResource::fail($message, 500);
    }

    // 2. 그 외 일반 웹 요청(브라우저 접속 등)인 경우
    // 별도의 return이 없으면 라라벨 기본 에러 핸들러가 실행됩니다.
    public function render($request, Throwable $e)
    {
        if ($e instanceof AppException) {
            Log::debug('handleApiError - AppException', ['errors' => $e->errors()]);
            
            return ApiResource::fail($e->getMessage(), $e->status(), $e->errors());
        }
        /**
         * $request->validated()시 실행되는 순간(정확히는 그 전에) 자동으로 던져지는 예외
         * HTTP Request -> AuthLoginRequest 생성 -> authorize() 실행 -> rules() 기반 Validation 실행 -> (성공 시에만) Controller 진입
         */
        $debug = (bool) config('app.debug');

        $message = $debug && $e->getMessage()
            ? $e->getMessage()
            : '서버 오류가 발생했습니다.';

        if ($e instanceof ValidationException) {
            return ApiResource::fail($message, 422, $e->errors());
        }

        if ($e instanceof AuthenticationException) {
            return ApiResource::fail($message, 401);
        }

        if ($e instanceof AuthorizationException) {
            return ApiResource::fail($message, 403);
        }

        if ($e instanceof ModelNotFoundException) {
            return ApiResource::fail($message, 404);
        }

        return ApiResource::fail($message, 500);
    }
}
