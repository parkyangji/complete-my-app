<?php

namespace Tests\Feature;

use App\Services\NginxErrorAlertService;
use Illuminate\Http\Client\ConnectionException;
use Illuminate\Http\Client\Factory;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use RuntimeException;
use Tests\TestCase;

class NginxErrorAlertTest extends TestCase
{
    private string $directory;

    private string $logPath;

    private string $statePath;

    private array $services = [];

    /** 임시 로그와 모의 웹훅으로 운영 데이터와 외부 요청을 격리한다. */
    protected function setUp(): void
    {
        parent::setUp();
        $this->directory = sys_get_temp_dir().'/nginx-alert-'.bin2hex(random_bytes(8));
        mkdir($this->directory, 0700);
        $this->logPath = $this->directory.'/access.log';
        $this->statePath = $this->directory.'/state.json';
        file_put_contents($this->logPath, '');
        config(['logging.channels.slack.url' => 'https://hooks.slack.com/services/test/webhook/secret']);
        Http::preventStrayRequests();
        Http::fake(['*' => Http::response('ok')]);
        Log::spy();
    }

    /** 파일 핸들을 닫고 이번 테스트에서 만든 파일만 정리한다. */
    protected function tearDown(): void
    {
        foreach ($this->services as $service) {
            $service->close();
        }
        File::deleteDirectory($this->directory);
        parent::tearDown();
    }

    /** 첫 시작은 기존 기록을 건너뛰고 새 5xx만 민감 정보 없이 전송한다. */
    public function test_first_start_skips_history_and_only_sends_new_server_errors(): void
    {
        $this->append(500, '/historical');
        $service = $this->startService();
        $this->append(200);
        $this->append(404);
        $this->append(502, '/api/widget?token=private-code');
        $service->poll(1000);
        $service->poll(1001);

        Http::assertSentCount(1);
        Http::assertSent(
            /** 상태 코드와 경로만 포함하고 쿼리와 로그 원문은 발송하지 않는다. */
            fn ($request) => str_contains($request['text'], 'HTTP 502')
                && str_contains($request['text'], 'GET /api/widget')
                && ! str_contains($request['text'], 'private-code')
                && ! str_contains($request['text'], '127.0.0.1')
                && $request['mrkdwn'] === false
        );
    }

    /** 60초 안의 모든 오류를 합쳐 다섯 건만 보내고 정확한 경계에서 재개한다. */
    public function test_sliding_window_suppresses_sixth_event_and_resumes_at_sixty_seconds(): void
    {
        $service = $this->startService();
        for ($index = 0; $index < 6; $index++) {
            $this->append(500 + $index, '/api/'.$index);
        }
        $service->poll(1000);
        $service->poll(1000.5);
        Http::assertSentCount(1);
        for ($time = 1001; $time <= 1004; $time++) {
            $service->poll($time);
        }
        $this->append(503);
        $service->poll(1059.999);
        Http::assertSentCount(5);
        $this->assertSame(2, $this->state()['suppressed']);
        $this->append(504, '/api/resumed');
        $service->poll(1060);
        Http::assertSentCount(6);
        $this->assertSame([], $this->state()['pending']);
    }

    /** 재시작해도 처리 위치와 다섯 건의 발송 한도가 유지된다. */
    public function test_restart_preserves_cursor_and_attempt_window(): void
    {
        $service = $this->startService();
        for ($time = 1000; $time <= 1004; $time++) {
            $this->append(500);
            $service->poll($time);
        }
        $service->close();
        $restarted = $this->startService();
        $this->append(502);
        $restarted->poll(1010);
        Http::assertSentCount(5);
        $this->append(503);
        $restarted->poll(1060);
        Http::assertSentCount(6);
    }

    /** 같은 로그를 읽는 두 프로세스가 같은 상태 파일을 동시에 사용하지 못한다. */
    public function test_duplicate_process_is_rejected(): void
    {
        $this->startService();
        $this->expectException(RuntimeException::class);
        $this->expectExceptionMessage('이미 실행 중');
        $this->startService();
    }

    /** 회전 후 재시작하면 이전 파일의 미처리 기록부터 새 파일로 이어 읽는다. */
    public function test_restart_after_rotation_drains_old_file_before_reading_new_file(): void
    {
        $service = $this->startService();
        $service->close();
        rename($this->logPath, $this->logPath.'.1');
        file_put_contents($this->logPath.'.1', $this->line(500, '/old'), FILE_APPEND);
        file_put_contents($this->logPath, $this->line(502, '/new'));
        $service = $this->startService();
        $service->poll(1000);
        $service->poll(1001);
        $service->poll(1002);

        Http::assertSentCount(2);
        $requests = Http::recorded();
        $this->assertStringContainsString('/old', $requests[0][0]['text']);
        $this->assertStringContainsString('/new', $requests[1][0]['text']);
    }

    /** 실행 중 로그 회전과 끝나지 않은 줄을 중복이나 부분 발송 없이 처리한다. */
    public function test_live_rotation_and_partial_lines(): void
    {
        $service = $this->startService();
        $line = $this->line(500, '/partial');
        file_put_contents($this->logPath, substr($line, 0, -1), FILE_APPEND);
        $service->poll(1000);
        Http::assertNothingSent();
        file_put_contents($this->logPath, "\n", FILE_APPEND);
        $service->poll(1001);
        rename($this->logPath, $this->logPath.'.1');
        file_put_contents($this->logPath, $this->line(503, '/rotated'));
        $service->poll(1002);
        $service->poll(1003);
        Http::assertSentCount(2);
    }

    /**
     * 새 파일 감시를 시작한 뒤에도 기존 파일에 늦게 기록된 오류를 수집한다.
     */
    public function test_late_writes_to_rotated_log_are_collected_after_new_file_is_opened(): void
    {
        $service = $this->startService();
        rename($this->logPath, $this->logPath.'.1');
        file_put_contents($this->logPath, '');
        $service->poll(1000);
        $service->poll(1061);
        file_put_contents($this->logPath.'.1', $this->line(502, '/late-old'), FILE_APPEND);
        $this->append(503, '/new');
        $service->poll(1062);
        $service->poll(1063);
        $service->poll(1064);

        Http::assertSentCount(2);
        $requests = Http::recorded();
        $this->assertStringContainsString('/late-old', $requests[0][0]['text']);
        $this->assertStringContainsString('/new', $requests[1][0]['text']);
    }

    /**
     * 파일 전환 중 재시작해도 두 파일의 위치와 발송 한도를 복원한다.
     */
    public function test_restart_restores_both_log_cursors_during_rotation(): void
    {
        $service = $this->startService();
        rename($this->logPath, $this->logPath.'.1');
        file_put_contents($this->logPath, $this->line(500, '/new-before-restart'));
        $service->poll(1000);
        $service->close();
        file_put_contents($this->logPath.'.1', $this->line(502, '/old-after-restart'), FILE_APPEND);
        $this->append(503, '/new-after-restart');
        $service = $this->startService();
        $service->poll(1000.5);
        Http::assertSentCount(1);
        $service->poll(1001);
        $service->poll(1002);
        $service->poll(1003);

        Http::assertSentCount(3);
        $this->assertSame(filesize($this->logPath), $this->state()['offset']);
        $this->assertSame(filesize($this->logPath.'.1'), $this->state()['rotated'][0]['offset']);
    }

    /**
     * 여러 회전 파일과 현재 파일의 오류에도 같은 다섯 건 한도를 적용한다.
     */
    public function test_multiple_rotations_share_the_same_send_limit(): void
    {
        $service = $this->startService();
        rename($this->logPath, $this->logPath.'.1');
        file_put_contents($this->logPath, '');
        $service->poll(1000);
        rename($this->logPath.'.1', $this->logPath.'.2');
        rename($this->logPath, $this->logPath.'.1');
        file_put_contents($this->logPath, '');
        $service->poll(1001);
        for ($index = 0; $index < 2; $index++) {
            file_put_contents($this->logPath.'.2', $this->line(500, '/oldest/'.$index), FILE_APPEND);
            file_put_contents($this->logPath.'.1', $this->line(502, '/old/'.$index), FILE_APPEND);
            $this->append(503, '/new/'.$index);
        }
        for ($time = 1002; $time <= 1008; $time++) {
            $service->poll($time);
        }

        Http::assertSentCount(5);
        $this->assertSame(1, $this->state()['suppressed']);
        $this->assertCount(2, $this->state()['rotated']);
        $paths = Http::recorded()->map(
            /**
             * 각 파일의 알림이 공통 발송 한도 안에서 수집됐는지 확인한다.
             */
            fn ($request) => $request[0]['text']
        )->implode("\n");
        $this->assertStringContainsString('/oldest/0', $paths);
        $this->assertStringContainsString('/old/0', $paths);
        $this->assertStringContainsString('/new/0', $paths);
    }

    /**
     * 기존 파일의 미완성 줄을 기다리는 동안 새 파일의 오류도 계속 수집한다.
     */
    public function test_partial_rotated_line_does_not_block_the_current_log(): void
    {
        $service = $this->startService();
        $oldLine = $this->line(502, '/old-partial');
        rename($this->logPath, $this->logPath.'.1');
        file_put_contents($this->logPath.'.1', substr($oldLine, 0, -1), FILE_APPEND);
        file_put_contents($this->logPath, $this->line(503, '/current'));
        $service->poll(1000);
        Http::assertSentCount(1);
        file_put_contents($this->logPath.'.1', "\n", FILE_APPEND);
        $service->poll(1001);
        Http::assertSentCount(2);
        $requests = Http::recorded();
        $this->assertStringContainsString('/current', $requests[0][0]['text']);
        $this->assertStringContainsString('/old-partial', $requests[1][0]['text']);
    }

    /**
     * 보관 정책으로 삭제된 파일도 열린 핸들에 남은 기록을 읽은 뒤 정리한다.
     */
    public function test_unlinked_rotated_log_is_drained_before_its_cursor_is_removed(): void
    {
        $service = $this->startService();
        rename($this->logPath, $this->logPath.'.1');
        file_put_contents($this->logPath, '');
        $service->poll(1000);
        file_put_contents($this->logPath.'.1', $this->line(502, '/before-unlink'), FILE_APPEND);
        unlink($this->logPath.'.1');
        $service->poll(1001);

        Http::assertSentCount(1);
        $this->assertSame([], $this->state()['rotated']);
        $service->close();
        $service = $this->startService();
        $this->append(503, '/after-cleanup');
        $service->poll(1002);
        Http::assertSentCount(2);
    }

    /**
     * 회전 로그 보관이 비정상적으로 늘면 파일을 버리는 대신 운영 오류로 드러낸다.
     */
    public function test_excess_retained_logs_fail_without_discarding_saved_cursors(): void
    {
        $service = $this->startService();
        for ($index = 0; $index < 16; $index++) {
            rename($this->logPath, $this->logPath.'.rotation-'.$index);
            file_put_contents($this->logPath, '');
            $service->poll(1000 + $index);
        }
        $this->assertCount(16, $this->state()['rotated']);
        rename($this->logPath, $this->logPath.'.rotation-16');
        file_put_contents($this->logPath, '');
        $this->expectException(RuntimeException::class);
        $this->expectExceptionMessage('16개를 초과');
        $service->poll(1016);
    }

    /**
     * 재시작 때 사라진 회전 파일을 발견하면 처리 위치를 임의로 버리지 않는다.
     */
    public function test_restart_rejects_a_missing_retained_log(): void
    {
        $service = $this->startService();
        rename($this->logPath, $this->logPath.'.1');
        file_put_contents($this->logPath, '');
        $service->poll(1000);
        $service->close();
        unlink($this->logPath.'.1');
        $this->expectException(RuntimeException::class);
        $this->expectExceptionMessage('이전에 읽던 로그');
        $this->startService();
    }

    /**
     * 이전 단일 파일 상태도 읽은 위치를 유지하면서 새 형식으로 변환한다.
     */
    public function test_version_one_state_is_migrated_without_replaying_logs(): void
    {
        $service = $this->startService();
        $this->append(500, '/sent');
        $service->poll(1000);
        $service->close();
        $state = $this->state();
        $state['version'] = 1;
        unset($state['rotated']);
        file_put_contents($this->statePath, json_encode($state));
        $service = $this->startService();
        $service->poll(1001);
        Http::assertSentCount(1);
        $this->append(502, '/new');
        $service->poll(1002);

        Http::assertSentCount(2);
        $this->assertSame(2, $this->state()['version']);
        $this->assertSame([], $this->state()['rotated']);
    }

    /** 처음 시작할 때 쓰이던 미완성 과거 줄은 마저 기록돼도 발송하지 않는다. */
    public function test_first_start_in_middle_of_line_skips_the_historical_remainder(): void
    {
        $line = $this->line(500, '/historical');
        file_put_contents($this->logPath, substr($line, 0, 30));
        $service = $this->startService();
        file_put_contents($this->logPath, substr($line, 30), FILE_APPEND);
        $this->append(502, '/new');
        $service->poll(1000);
        Http::assertSentCount(1);
        Http::assertSent(
            /** 새로 시작한 요청만 전송됐는지 확인한다. */
            fn ($request) => str_contains($request['text'], '/new')
        );
    }

    /** 대기 예약도 재시작 후 복원돼 추가 오류가 여섯 번째 예약으로 들어가지 않는다. */
    public function test_pending_reservations_survive_restart(): void
    {
        $service = $this->startService();
        for ($index = 0; $index < 5; $index++) {
            $this->append(500);
        }
        $service->poll(1000);
        $service->close();
        $service = $this->startService();
        $this->append(502);
        $service->poll(1001);
        $this->assertSame(1, $this->state()['suppressed']);
        for ($time = 1002; $time <= 1005; $time++) {
            $service->poll($time);
        }
        Http::assertSentCount(5);
    }

    /** 시스템 시간이 뒤로 이동해도 최근 발송 한도가 풀리지 않는다. */
    public function test_backward_clock_does_not_reset_limit(): void
    {
        $service = $this->startService();
        for ($time = 1000; $time <= 1004; $time++) {
            $this->append(500);
            $service->poll($time);
        }
        $this->append(500);
        $service->poll(900);
        Http::assertSentCount(5);
        $this->assertSame(1, $this->state()['suppressed']);
    }

    /** 잘라낸 로그는 새 시작 위치부터 이어 읽는다. */
    public function test_truncated_log_is_read_from_beginning(): void
    {
        $this->append(200, '/long-historical-path');
        $service = $this->startService();
        file_put_contents($this->logPath, $this->line(500, '/new'));
        $service->poll(1000);
        Http::assertSentCount(1);
    }

    /** 429 대기 중 오류와 예약을 생략하고 Retry-After 이후 새 오류부터 발송한다. */
    public function test_retry_after_is_persisted_and_suppressed_errors_are_not_replayed(): void
    {
        Http::swap(new Factory);
        Http::preventStrayRequests();
        Http::fakeSequence()->push('rate_limited', 429, ['Retry-After' => '120'])->push('ok');
        $service = $this->startService();
        $this->append(500);
        $this->append(502);
        $service->poll(1000);
        $service->close();
        $service = $this->startService();
        $this->append(503);
        $service->poll(1119);
        Http::assertSentCount(1);
        $this->assertSame(2, $this->state()['suppressed']);
        $this->append(504);
        $service->poll(1121);
        Http::assertSentCount(2);
    }

    /** 통신 예외의 비밀 URL을 숨기고 실패한 시도도 발송 한도에 포함한다. */
    public function test_failed_attempts_count_toward_limit_without_logging_secret(): void
    {
        Http::swap(new Factory);
        Http::preventStrayRequests();
        Http::fake(
            /** 실제 HTTP 호출 없이 웹훅 URL을 포함한 통신 예외를 재현한다. */
            fn () => throw new ConnectionException('https://hooks.slack.com/services/private-secret')
        );
        $service = $this->startService();
        for ($time = 1000; $time <= 1005; $time++) {
            $this->append(500);
            $service->poll($time);
        }
        $this->assertCount(5, $this->state()['attempts']);
        $this->assertSame(1, $this->state()['suppressed']);
        Log::shouldHaveReceived('warning')->with('Nginx Slack 알림 전송 실패', [
            'exception_type' => ConnectionException::class,
        ])->times(5);
    }

    /** HTTP 영구 오류는 원문 없이 기록하고 같은 오류를 자동 재발송하지 않는다. */
    public function test_permanent_http_error_is_not_retried(): void
    {
        Http::swap(new Factory);
        Http::preventStrayRequests();
        Http::fakeSequence()->push('invalid_token secret-value', 403);
        $service = $this->startService();
        $this->append(500);
        $service->poll(1000);
        $service->poll(1060);
        Http::assertSentCount(1);
        Log::shouldHaveReceived('warning')->with('Nginx Slack 알림 응답 오류', ['status' => 403])->once();
    }

    /** 잘못된 상태 파일은 한도와 위치를 초기화하는 대신 오류로 드러낸다. */
    public function test_corrupt_state_is_rejected(): void
    {
        file_put_contents($this->statePath, '{broken');
        $this->expectException(RuntimeException::class);
        $this->expectExceptionMessage('손상');
        $this->startService();
    }

    /** 실제 Artisan 진입점에서 웹훅 누락을 설명하고 상태 파일을 만들지 않는다. */
    public function test_command_rejects_missing_webhook_without_creating_state(): void
    {
        config(['logging.channels.slack.url' => null]);
        $this->artisan('alerts:watch-nginx', [
            '--log' => $this->logPath,
            '--state' => $this->statePath,
        ])->expectsOutput('LOG_SLACK_WEBHOOK_URL에 올바른 Slack Incoming Webhook URL을 설정하세요.')
            ->assertExitCode(1);
        $this->assertFileDoesNotExist($this->statePath);
        Http::assertNothingSent();
    }

    /** 누락된 이전 로그를 임의로 건너뛰지 않고 운영자가 확인할 오류를 반환한다. */
    public function test_missing_saved_log_is_rejected(): void
    {
        $service = $this->startService();
        $service->close();
        rename($this->logPath, $this->directory.'/unrelated.log');
        file_put_contents($this->logPath, '');
        $this->expectException(RuntimeException::class);
        $this->expectExceptionMessage('이전에 읽던 로그');
        $this->startService();
    }

    /** 테스트마다 같은 로그와 상태 경로로 감시 서비스를 준비한다. */
    private function startService(): NginxErrorAlertService
    {
        $service = new NginxErrorAlertService;
        $this->services[] = $service;
        $service->start($this->logPath, $this->statePath, 'test-instance');

        return $service;
    }

    /** 테스트 접근 로그 한 줄을 추가한다. */
    private function append(int $status, string $path = '/api/test'): void
    {
        file_put_contents($this->logPath, $this->line($status, $path), FILE_APPEND);
    }

    /** Nginx 기본 combined 형식의 완성된 접근 로그를 생성한다. */
    private function line(int $status, string $path): string
    {
        return '127.0.0.1 - - [23/Dec/2026:00:00:00 +0900] "GET '.$path.' HTTP/1.1" '.$status.' 10 "-" "test"'."\n";
    }

    /** 저장한 상태를 읽어 재시작과 발송 한도 결과를 확인한다. */
    private function state(): array
    {
        return json_decode(file_get_contents($this->statePath), true, flags: JSON_THROW_ON_ERROR);
    }
}
