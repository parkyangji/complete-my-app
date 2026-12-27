<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Validator;
use RuntimeException;
use Throwable;

/**
 * NginxErrorAlertService 클래스는 Nginx 에러 로그를 감시하고 알림을 보내는 서비스입니다.
 */
class NginxErrorAlertService
{
    private const WINDOW_SECONDS = 60;

    private const MAX_REQUESTS = 5;

    private const READ_BYTES_PER_POLL = 1048576;

    private $logHandle = null;

    private $lockHandle = null;

    private string $logPath;

    private string $statePath;

    private string $instance;

    private string $webhook;

    private array $state;

    /** 설정과 상태를 검증하고 단일 실행 잠금과 접근 로그를 연다. */
    public function start(string $logPath, string $statePath, string $instance): void
    {
        $webhook = config('logging.channels.slack.url');
        if (! is_string($webhook) || ! preg_match('~\Ahttps://hooks\.slack\.com/services/[^\s]+\z~D', $webhook)) {
            throw new RuntimeException('LOG_SLACK_WEBHOOK_URL에 올바른 Slack Incoming Webhook URL을 설정하세요.');
        }
        if (! str_starts_with($logPath, '/') || ! str_starts_with($statePath, '/') || $logPath === $statePath) {
            throw new RuntimeException('로그와 상태 파일에는 서로 다른 절대 경로가 필요합니다.');
        }
        $this->logPath = $logPath;
        $this->statePath = $statePath;
        $this->instance = $instance;
        $this->webhook = $webhook;
        $directory = dirname($statePath);
        if (! is_dir($directory) && ! mkdir($directory, 0700, true) && ! is_dir($directory)) {
            throw new RuntimeException('알림 상태 디렉터리를 만들 수 없습니다.');
        }
        $this->lockHandle = fopen($statePath.'.lock', 'c');
        if ($this->lockHandle === false || ! flock($this->lockHandle, LOCK_EX | LOCK_NB)) {
            throw new RuntimeException('동일한 상태 파일을 사용하는 감시 작업이 이미 실행 중이거나 잠금을 열 수 없습니다.');
        }
        chmod($statePath.'.lock', 0600);
        if (is_file($statePath)) {
            $this->loadState();
            $this->openSavedLog();
        } else {
            $this->logHandle = $this->openLog($logPath);
            fseek($this->logHandle, 0, SEEK_END);
            $end = ftell($this->logHandle);
            $discardPartial = false;
            if ($end > 0) {
                fseek($this->logHandle, -1, SEEK_END);
                $discardPartial = fread($this->logHandle, 1) !== "\n";
            }
            $stat = fstat($this->logHandle);
            $this->state = [
                'version' => 1,
                'log_path' => $logPath,
                'device' => $stat['dev'],
                'inode' => $stat['ino'],
                'offset' => ftell($this->logHandle),
                'discard_partial' => $discardPartial,
                'attempts' => [],
                'pending' => [],
                'suppressed' => 0,
                'blocked_until' => 0,
                'last_time' => 0,
            ];
            $this->saveState();
        }
    }

    /** 새 로그를 제한된 크기만큼 읽고 최근 60초의 발송 한도 안에서 한 건을 보낸다. */
    public function poll(?float $time = null): void
    {
        $now = max($time ?? microtime(true), $this->state['last_time']);
        $this->state['attempts'] = array_values(array_filter(
            $this->state['attempts'],
            /** 60초가 지난 발송 시각을 한도에서 제외한다. */
            fn ($time) => $time > $now - self::WINDOW_SECONDS
        ));
        $this->readLog($now);
        $now = max($time ?? microtime(true), $now);
        if ($this->state['pending'] === [] || $now < $this->state['blocked_until']) {
            return;
        }
        $attempts = $this->state['attempts'];
        if ($attempts !== [] && $now < end($attempts) + 1) {
            return;
        }
        $event = array_shift($this->state['pending']);
        $this->state['attempts'][] = $now;
        $this->state['last_time'] = $now;
        $this->saveState();
        $this->send($event, $now);
    }

    /** 열린 로그 파일과 단일 실행 잠금을 해제한다. */
    public function close(): void
    {
        if (is_resource($this->logHandle)) {
            fclose($this->logHandle);
        }
        if (is_resource($this->lockHandle)) {
            fclose($this->lockHandle);
        }
        $this->logHandle = null;
        $this->lockHandle = null;
    }

    /** 저장한 상태의 형식과 감시 대상 로그를 검증한다. */
    private function loadState(): void
    {
        if (filesize($this->statePath) > 65536) {
            throw new RuntimeException('알림 상태 파일의 크기가 올바르지 않습니다.');
        }
        $state = json_decode(file_get_contents($this->statePath), true);
        $rules = [
            'version' => 'required|integer|in:1',
            'log_path' => 'required|string',
            'device' => 'required|integer|min:0',
            'inode' => 'required|integer|min:0',
            'offset' => 'required|integer|min:0',
            'discard_partial' => 'required|boolean',
            'attempts' => 'present|array|max:5',
            'attempts.*' => 'numeric|min:0',
            'pending' => 'present|array|max:5',
            'pending.*.time' => 'required|string|max:128',
            'pending.*.status' => 'required|integer|between:500,599',
            'pending.*.method' => 'required|string|max:32',
            'pending.*.path' => 'required|string|max:512',
            'suppressed' => 'required|integer|min:0',
            'blocked_until' => 'required|numeric|min:0',
            'last_time' => 'required|numeric|min:0',
        ];
        if (! is_array($state) || Validator::make($state, $rules)->fails() || $state['log_path'] !== $this->logPath
            || count($state['attempts']) + count($state['pending']) > self::MAX_REQUESTS) {
            throw new RuntimeException('알림 상태 파일이 손상됐거나 다른 로그의 상태입니다.');
        }
        $this->state = $state;
    }

    /** 재시작 전 읽던 로그를 회전된 파일까지 찾아 처리 위치로 연다. */
    private function openSavedLog(): void
    {
        foreach (glob($this->logPath.'*') as $path) {
            if (! is_file($path) || str_ends_with($path, '.gz')) {
                continue;
            }
            $stat = stat($path);
            if ($stat['dev'] === $this->state['device'] && $stat['ino'] === $this->state['inode']) {
                $this->logHandle = $this->openLog($path);
                $offset = $stat['size'] < $this->state['offset'] ? 0 : $this->state['offset'];
                fseek($this->logHandle, $offset);

                return;
            }
        }
        throw new RuntimeException('이전에 읽던 로그 파일을 찾을 수 없습니다. 회전·압축 이력을 확인하세요.');
    }

    /** 접근 로그를 읽기 전용으로 열고 경로와 권한 오류를 드러낸다. */
    private function openLog(string $path)
    {
        $handle = fopen($path, 'rb');
        if ($handle === false) {
            throw new RuntimeException('Nginx 접근 로그를 열 수 없습니다. 경로와 읽기 권한을 확인하세요.');
        }

        return $handle;
    }

    /** 완성된 로그 줄을 읽고 발송 예약과 처리 위치를 저장한다. */
    private function readLog(float $now): void
    {
        clearstatcache();
        $stat = fstat($this->logHandle);
        $offset = ftell($this->logHandle);
        if ($stat['size'] < $offset) {
            $offset = 0;
            $this->state['discard_partial'] = false;
        }
        fseek($this->logHandle, $offset);
        $readBytes = 0;
        $changed = false;
        while ($readBytes < self::READ_BYTES_PER_POLL) {
            $offset = ftell($this->logHandle);
            $line = fgets($this->logHandle, 65537);
            if ($line === false) {
                break;
            }
            if (! str_ends_with($line, "\n")) {
                fseek($this->logHandle, $offset);
                if (strlen($line) === 65536) {
                    throw new RuntimeException('Nginx 로그 한 줄이 64KB를 초과했습니다. 로그 형식을 확인하세요.');
                }
                break;
            }
            $readBytes += strlen($line);
            $event = $this->state['discard_partial'] ? null : $this->parseLine($line);
            $this->state['discard_partial'] = false;
            if ($event !== null) {
                if (count($this->state['attempts']) + count($this->state['pending']) >= self::MAX_REQUESTS
                    || $now < $this->state['blocked_until']) {
                    $this->state['suppressed']++;
                } else {
                    $this->state['pending'][] = $event;
                }
            }
            $this->state['offset'] = ftell($this->logHandle);
            $changed = true;
        }
        if (feof($this->logHandle)) {
            $changed = $this->rotateLog() || $changed;
        }
        if ($changed) {
            $this->state['last_time'] = $now;
            $this->saveState();
        }
    }

    /** Nginx combined 로그에서 쿼리 문자열을 제거한 5xx 정보를 추출한다. */
    private function parseLine(string $line): ?array
    {
        if (! preg_match('/^\S+\s+\S+\s+\S+\s+\[([^\]]+)\]\s+"([^"]*)"\s+(\d{3})(?:\s|$)/', $line, $fields)) {
            throw new RuntimeException('Nginx 접근 로그 형식이 combined 형식과 다릅니다.');
        }
        $status = (int) $fields[3];
        if ($status < 500 || $status > 599) {
            return null;
        }
        $request = explode(' ', $fields[2], 3);
        if (count($request) !== 3) {
            throw new RuntimeException('5xx 로그의 요청 정보를 해석할 수 없습니다.');
        }
        $path = parse_url($request[1], PHP_URL_PATH);

        return [
            'time' => substr($fields[1], 0, 128),
            'status' => $status,
            'method' => substr($request[0], 0, 32),
            'path' => is_string($path) && $path !== '' ? substr($path, 0, 512) : '[invalid request target]',
        ];
    }

    /** 기존 파일을 끝까지 읽으면 회전 후 새 접근 로그로 전환한다. */
    private function rotateLog(): bool
    {
        if (fstat($this->logHandle)['size'] > ftell($this->logHandle)) {
            return false;
        }
        if (! is_file($this->logPath)) {
            return false;
        }
        $stat = stat($this->logPath);
        if ($stat['dev'] === $this->state['device'] && $stat['ino'] === $this->state['inode']) {
            return false;
        }
        $newHandle = $this->openLog($this->logPath);
        $stat = fstat($newHandle);
        fclose($this->logHandle);
        $this->logHandle = $newHandle;
        $this->state['device'] = $stat['dev'];
        $this->state['inode'] = $stat['ino'];
        $this->state['offset'] = 0;
        $this->state['discard_partial'] = false;

        return true;
    }

    /** 슬랙에 전송하고 웹훅 비밀값 노출 없이 실패와 429 대기를 기록한다. */
    private function send(array $event, float $now): void
    {
        $text = sprintf("[%s] HTTP %d\n%s\n%s %s", $this->instance, $event['status'], $event['time'], $event['method'], $event['path']);
        $startedAt = hrtime(true);
        try {
            $response = Http::connectTimeout(3)->timeout(5)
                ->withOptions(['allow_redirects' => false])
                ->post($this->webhook, [
                    'text' => htmlspecialchars($text, ENT_NOQUOTES | ENT_SUBSTITUTE, 'UTF-8'),
                    'mrkdwn' => false,
                    'unfurl_links' => false,
                    'unfurl_media' => false,
                ]);
        } catch (Throwable $exception) {
            Log::warning('Nginx Slack 알림 전송 실패', ['exception_type' => $exception::class]);

            return;
        }
        if ($response->status() === 429) {
            $retryAfter = $response->header('Retry-After');
            $seconds = ctype_digit($retryAfter) ? max(1, (int) $retryAfter) : 60;
            $this->state['blocked_until'] = $now + (hrtime(true) - $startedAt) / 1000000000 + $seconds;
            $this->state['suppressed'] += count($this->state['pending']);
            $this->state['pending'] = [];
            $this->saveState();
        }
        if ($response->status() !== 200 || trim($response->body()) !== 'ok') {
            Log::warning('Nginx Slack 알림 응답 오류', ['status' => $response->status()]);
        }
    }

    /** 같은 디렉터리에서 상태 파일을 원자적으로 교체한다. */
    private function saveState(): void
    {
        $json = json_encode($this->state, JSON_THROW_ON_ERROR | JSON_INVALID_UTF8_SUBSTITUTE);
        $temporary = tempnam(dirname($this->statePath), '.nginx-alert-');
        if ($temporary === false) {
            throw new RuntimeException('알림 상태 임시 파일을 만들 수 없습니다.');
        }
        try {
            chmod($temporary, 0600);
            if (file_put_contents($temporary, $json) !== strlen($json) || ! rename($temporary, $this->statePath)) {
                throw new RuntimeException('알림 상태 파일을 저장할 수 없습니다.');
            }
        } finally {
            if (is_file($temporary)) {
                unlink($temporary);
            }
        }
    }
}
