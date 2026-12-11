<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;
use Illuminate\Support\Facades\Log;
use Symfony\Component\HttpFoundation\Response;

// php artisan make:resource 파일명
class ApiResource extends JsonResource
{
     // JsonResource가 JSON으로 변환될 때 호출되는 함수 // ApiResource::make(...) 를 호출하면 내부적으로 이 toArray()가 실행됨
    //  라라벨의 Resource 클래스에서 toArray($request)라고 쓰는 이유는 **"이 데이터를 요청(Request)한 상황에 따라 응답 구성을 다르게 하기 위해서"**입니다.
    public function toArray(Request $request)   
    {
        $r = $this->resource ?? [];
        return [
            'success' => (bool)($r['success'] ?? false),
            'message' => $r['message'] ?? null,
            'content' => $r['content'] ?? null,
            'errors'  => $r['errors'] ?? null,
        ];
    }

    public static function respond(
        bool $success,
        mixed $content = null,
        ?string $message = null,
        mixed $errors = null,
        int $status = Response::HTTP_OK
    ) {
        // $this->toResponse(...) : 라라벨 API 리소스의 특징인 'data' => [...] 형태로 데이터를 감쌉니다.
        // TODO : 라라벨 response시 data로 감싸는 이유에 대해 조사 필요
        return self::make([
            'success' => $success,
            'message' => $message,
            'content' => $content,
            'errors'  => $errors,
        ])->response()->setStatusCode($status);
    }

    public static function ok(mixed $content = null, ?string $message = null, int $status = Response::HTTP_OK)
    {
        return self::respond(true, $content, $message, null, $status);
    }

    public static function fail(string $message, int $status = Response::HTTP_OK, mixed $errors = null, mixed $content = null)
    {
        $response = self::respond(false, $content, $message, $errors, $status);

        if (app()->environment('local')) {
            Log::debug('API fail response - ', [
                'method' => request()->method(),
                'path' => request()->path(),
                'status' => $response->getStatusCode(),
                'result' => $response->getData(true),
            ]);
        }

        return $response;
    }

}
