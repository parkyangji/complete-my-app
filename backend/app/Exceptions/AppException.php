<?php

namespace App\Exceptions;

use Exception;
/**
 * AppException는 비즈니스 에러다. 시스템 장애가 아니라 앱의 비즈니스 규칙상 발생하는 실패.
 * 
 * 클라이언트 에러 = 클라이언트의 요청, 입력, 인증 상태, 권한, 리소스 조건 때문에 발생한 실패
 * 시스템 에러 = 서버 코드/DB/인프라/예상 못 한 상태 때문에 발생한 진짜 오류
 * 비즈니스 에러 = 시스템 문제는 아니지만 앱 규칙상 처리할 수 없는 정상적인 실패
 */
class AppException extends Exception
{
    public function __construct(
        string $message,
        private int $status = 200,
        private mixed $errors = null,
    ) {
        parent::__construct($message);
    }

    public function status(): int
    {
        return $this->status;
    }

    public function errors(): mixed
    {
        return $this->errors;
    }
}
