<?php

namespace Tests\Feature;

use App\Exceptions\AppException;
use App\Http\Resources\ApiResource;
use Illuminate\Auth\Access\AuthorizationException;
use Illuminate\Auth\AuthenticationException;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Route;
use Illuminate\Validation\ValidationException;
use Mockery;
use RuntimeException;
use Tests\TestCase;
use Throwable;

class ErrorLoggingTest extends TestCase
{
    public function test_validation_failure_logs_full_response_without_request_values(): void
    {
        $this->app['env'] = 'local';
        Route::post('/_tests/validation-error', function () {
            throw ValidationException::withMessages(['password' => ['입력값이 올바르지 않습니다.']]);
        });
        Log::spy();

        $response = $this->postJson('/_tests/validation-error?code=private-code', ['password' => 'private-password'])
            ->assertUnprocessable();

        Log::shouldHaveReceived('debug')->with('API fail response - ', [
            'method' => 'POST',
            'path' => '_tests/validation-error',
            'status' => 422,
            'result' => $response->json(),
        ])->once();
        Log::shouldNotHaveReceived('log');
    }

    public function test_authentication_and_authorization_failures_are_logged(): void
    {
        $this->app['env'] = 'local';
        Route::get('/_tests/auth-error', function () {
            throw new AuthenticationException();
        });
        Route::get('/_tests/permission-error', function () {
            throw new AuthorizationException();
        });
        Log::spy();

        $authResponse = $this->getJson('/_tests/auth-error')->assertUnauthorized();
        $permissionResponse = $this->getJson('/_tests/permission-error')->assertJsonPath('data.success', false);

        Log::shouldHaveReceived('debug')->with('API fail response - ', [
            'method' => 'GET',
            'path' => '_tests/auth-error',
            'status' => 401,
            'result' => $authResponse->json(),
        ])->once();
        Log::shouldHaveReceived('debug')->with('API fail response - ', [
            'method' => 'GET',
            'path' => '_tests/permission-error',
            'status' => $permissionResponse->status(),
            'result' => $permissionResponse->json(),
        ])->once();
        Log::shouldNotHaveReceived('log');
    }

    public function test_server_exception_keeps_default_reporting_without_duplicate_logs(): void
    {
        $this->assertDefaultReporting(new RuntimeException('테스트 서버 오류'), 500);
    }

    public function test_business_exception_is_logged_once(): void
    {
        $this->assertDefaultReporting(new AppException('테스트 비즈니스 오류', 409), 409);
    }

    private function assertDefaultReporting(Throwable $exception, int $status): void
    {
        $this->app['env'] = 'local';
        Route::get('/_tests/server-error', function () use ($exception) {
            throw $exception;
        });
        Log::spy();

        $response = $this->getJson('/_tests/server-error')->assertStatus($status);

        Log::shouldHaveReceived('error')->with($exception->getMessage(), Mockery::on(
            fn (array $context) => $context['method'] === 'GET'
                && $context['path'] === '_tests/server-error'
                && $context['exception_type'] === $exception::class
                && $context['exception'] === $exception
        ))->once();
        Log::shouldHaveReceived('debug')->with('API fail response - ', [
            'method' => 'GET',
            'path' => '_tests/server-error',
            'status' => $status,
            'result' => $response->json(),
        ])->once();
        Log::shouldNotHaveReceived('log');
    }

    public function test_failure_without_an_exception_logs_the_actual_response_even_with_status_200(): void
    {
        $this->app['env'] = 'local';
        Route::post('/_tests/direct-failure', fn () => ApiResource::fail(
            '이미 사용 중인 아이디입니다.', 200, ['username' => ['중복된 아이디']], ['available' => false]
        ));
        Log::spy();

        $response = $this->postJson('/_tests/direct-failure')->assertOk();

        Log::shouldHaveReceived('debug')->with('API fail response - ', [
            'method' => 'POST',
            'path' => '_tests/direct-failure',
            'status' => 200,
            'result' => $response->json(),
        ])->once();
    }

    public function test_success_response_is_not_logged(): void
    {
        $this->app['env'] = 'local';
        Route::get('/_tests/success', fn () => ApiResource::ok());
        Log::spy();

        $this->getJson('/_tests/success')->assertOk();

        Log::shouldNotHaveReceived('debug');
    }

    public function test_failure_response_is_not_logged_in_production(): void
    {
        $this->app['env'] = 'production';
        Route::get('/_tests/direct-failure', fn () => ApiResource::fail('테스트 실패', 400));
        Log::spy();

        $this->getJson('/_tests/direct-failure')->assertStatus(400);

        Log::shouldNotHaveReceived('debug');
    }
}
