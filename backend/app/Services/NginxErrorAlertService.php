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

    private const MAX_ROTATED_LOGS = 16;

    private $logHandle = null;

    private array $rotatedHandles = [];

    private $lockHandle = null;

    private string $logPath;

    private string $statePath;

    private string $instance;

    private string $webhook;

    private array $state;

    /**
     * 설정과 상태를 검증하고 단일 실행 잠금과 접근 로그를 연다.
     */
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
            $this->logHandle = $this->openSavedLog($this->state);
            foreach ($this->state['rotated'] as $cursor) {
                $this->rotatedHandles[] = $this->openSavedLog($cursor);
            }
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
                'version' => 2,
                'log_path' => $logPath,
                'device' => $stat['dev'],
                'inode' => $stat['ino'],
                'offset' => ftell($this->logHandle),
                'discard_partial' => $discardPartial,
                'rotated' => [],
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

    /**
     * 현재 파일과 회전된 파일의 핸들 및 단일 실행 잠금을 해제한다.
     */
    public function close(): void
    {
        if (is_resource($this->logHandle)) {
            fclose($this->logHandle);
        }
        foreach ($this->rotatedHandles as $handle) {
            fclose($handle);
        }
        if (is_resource($this->lockHandle)) {
            fclose($this->lockHandle);
        }
        $this->logHandle = null;
        $this->rotatedHandles = [];
        $this->lockHandle = null;
    }

    /**
     * 저장한 상태를 검증하고 이전 단일 파일 상태를 다중 파일 형식으로 변환한다.
     */
    private function loadState(): void
    {
        if (filesize($this->statePath) > 65536) {
            throw new RuntimeException('알림 상태 파일의 크기가 올바르지 않습니다.');
        }
        $state = json_decode(file_get_contents($this->statePath), true);
        $rules = [
            'version' => 'required|integer|in:1,2',
            'log_path' => 'required|string',
            'device' => 'required|integer|min:0',
            'inode' => 'required|integer|min:0',
            'offset' => 'required|integer|min:0',
            'discard_partial' => 'required|boolean',
            'rotated' => 'present_if:version,2|array|max:'.self::MAX_ROTATED_LOGS,
            'rotated.*.device' => 'required|integer|min:0',
            'rotated.*.inode' => 'required|integer|min:0',
            'rotated.*.offset' => 'required|integer|min:0',
            'rotated.*.discard_partial' => 'required|boolean',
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
        if ($state['version'] === 1) {
            $state['version'] = 2;
            $state['rotated'] = [];
        }
        $this->state = $state;
    }

    /**
     * 저장한 파일 식별자에 해당하는 압축 전 로그를 찾아 읽던 위치로 연다.
     */
    private function openSavedLog(array $cursor)
    {
        foreach (glob($this->logPath.'*') as $path) {
            if (! is_file($path) || str_ends_with($path, '.gz')) {
                continue;
            }
            $stat = stat($path);
            if ($stat['dev'] === $cursor['device'] && $stat['ino'] === $cursor['inode']) {
                $handle = $this->openLog($path);
                fseek($handle, $cursor['offset']);

                return $handle;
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

    /**
     * 회전 전후 로그를 함께 읽고 보관이 끝난 파일의 마지막 기록까지 처리한다.
     */
    private function readLog(float $now): void
    {
        clearstatcache();
        $changed = $this->rotateLog();
        $readBytes = 0;
        foreach ($this->rotatedHandles as $index => $handle) {
            $changed = $this->readFile($handle, $this->state['rotated'][$index], $now, $readBytes) || $changed;
            $stat = fstat($handle);
            if ($stat['nlink'] === 0 && $stat['size'] === $this->state['rotated'][$index]['offset']) {
                fclose($handle);
                unset($this->rotatedHandles[$index], $this->state['rotated'][$index]);
                $changed = true;
            }
        }
        $this->rotatedHandles = array_values($this->rotatedHandles);
        $this->state['rotated'] = array_values($this->state['rotated']);
        $changed = $this->readFile($this->logHandle, $this->state, $now, $readBytes) || $changed;
        if ($changed) {
            $this->state['last_time'] = $now;
            $this->saveState();
        }
    }

    /**
     * 파일별 읽은 위치를 갱신하고 모든 파일에 공통 읽기량과 발송 한도를 적용한다.
     */
    private function readFile($handle, array &$cursor, float $now, int &$readBytes): bool
    {
        $stat = fstat($handle);
        $offset = $cursor['offset'];
        $changed = false;
        if ($stat['size'] < $offset) {
            $offset = 0;
            $cursor['offset'] = 0;
            $cursor['discard_partial'] = false;
            $changed = true;
        }
        fseek($handle, $offset);
        while ($readBytes < self::READ_BYTES_PER_POLL) {
            $offset = ftell($handle);
            $line = fgets($handle, 65537);
            if ($line === false) {
                break;
            }
            if (! str_ends_with($line, "\n")) {
                fseek($handle, $offset);
                if (strlen($line) === 65536) {
                    throw new RuntimeException('Nginx 로그 한 줄이 64KB를 초과했습니다. 로그 형식을 확인하세요.');
                }
                break;
            }
            $readBytes += strlen($line);
            $event = $cursor['discard_partial'] ? null : $this->parseLine($line);
            $cursor['discard_partial'] = false;
            if ($event !== null) {
                if (count($this->state['attempts']) + count($this->state['pending']) >= self::MAX_REQUESTS
                    || $now < $this->state['blocked_until']) {
                    $this->state['suppressed']++;
                } else {
                    $this->state['pending'][] = $event;
                }
            }
            $cursor['offset'] = ftell($handle);
            $changed = true;
        }

        return $changed;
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

    /**
     * 새 접근 로그를 열되 기존 파일은 보관이 끝날 때까지 함께 감시한다.
     */
    private function rotateLog(): bool
    {
        if (! is_file($this->logPath)) {
            return false;
        }
        $stat = stat($this->logPath);
        if ($stat['dev'] === $this->state['device'] && $stat['ino'] === $this->state['inode']) {
            return false;
        }
        $newHandle = $this->openLog($this->logPath);
        $stat = fstat($newHandle);
        if ($stat['dev'] === $this->state['device'] && $stat['ino'] === $this->state['inode']) {
            fclose($newHandle);

            return false;
        }
        if (count($this->rotatedHandles) >= self::MAX_ROTATED_LOGS) {
            fclose($newHandle);
            throw new RuntimeException('압축 전 회전 로그가 16개를 초과했습니다. 로그 보관 설정을 확인하세요.');
        }
        $this->rotatedHandles[] = $this->logHandle;
        $this->state['rotated'][] = [
            'device' => $this->state['device'],
            'inode' => $this->state['inode'],
            'offset' => $this->state['offset'],
            'discard_partial' => $this->state['discard_partial'],
        ];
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
