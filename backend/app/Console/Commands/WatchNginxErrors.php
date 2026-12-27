<?php

namespace App\Console\Commands;

use App\Services\NginxErrorAlertService;
use Illuminate\Console\Command;
use RuntimeException;
use Throwable;

/**
 * Laravel의 콘솔 명령용 기본 클래스인 Command를 상속
 * Command 클래스는 터미널에서 명령어를 입력해 Laravel 코드를 실행하는 기능을 제공합니다.
 * 
 * php artisan alerts:watch-nginx 를 실행하면 Nginx 5xx 오류를 실시간 감시하고 최근 60초당 최대 5건을 슬랙에 전송합니다.
 */
class WatchNginxErrors extends Command
{
    /**
     * protected는 클래스 내부와 상속 관계에 있는 클래스에서 접근할 수 있는 범위
     * 부모 Command에 있는 $signature와 $description 속성을 자식 클래스에서 오버라이드
     */
    protected $signature = 'alerts:watch-nginx
        {--log=/var/log/nginx/access.log : 감시할 Nginx combined 형식 접근 로그의 절대 경로}
        {--state= : 처리 위치와 발송 이력을 저장할 JSON 파일의 절대 경로}
        {--instance=complete-my-app-api : 슬랙에 표시할 인스턴스 이름}';

    protected $description = 'Nginx 5xx를 실시간 감시하고 최근 60초당 최대 5건을 슬랙에 전송합니다.';

    private bool $running = true;

    /** 감시 서비스를 실행하고 종료 신호를 받으면 파일과 잠금을 정리한다. */
    public function handle(NginxErrorAlertService $service): int
    {
        try {
            // $this->option('log')로 실행 옵션 읽기
            // ?: 연산자는 null 병합 연산자로, 왼쪽 값이 참으로 평가되면 그 값을 사용하고, 거짓으로 평가되면 오른쪽 값을 사용해요.
            // --state 옵션을 입력하면 그 경로를 사용하고, 생략하면 기본 경로를 사용
            $statePath = $this->option('state') ?: storage_path('app/private/nginx-alerts/state.json');

            // 감시 준비
            $service->start($this->option('log'), $statePath, $this->option('instance'));
            // 종료 신호 처리 등록
            // PHP의 프로세스 제어 확장인 pcntl이 설치돼 있으면, 종료 신호를 받았을 때 이 객체의 stop()을 호출하도록 등록
            if (extension_loaded('pcntl')) {
                // SIGTERM은 서비스 중지 등에 사용하는 종료 요청이고, SIGINT는 보통 터미널에서 Ctrl+C를 누르면 발생
                $this->trap([SIGTERM, SIGINT], [$this, 'stop']);
            }
            $this->info('Nginx 오류 감시를 시작했습니다. 최근 60초당 최대 5건을 전송합니다.');
            while ($this->running) {
                $service->poll(); // poll()이 새 로그를 읽고 발송 조건을 확인
                usleep(100000);
            }

            return self::SUCCESS;
        } catch (Throwable $exception) {
            $this->error($exception instanceof RuntimeException
                ? $exception->getMessage()
                : '감시 작업 실패: '.$exception::class);

            return self::FAILURE;
        } finally {
            $service->close();
        }
    }

    /** 종료 신호를 받으면 현재 처리 이후 감시 반복을 종료한다. */
    public function stop(int $signal): void
    {
        $this->running = false;
    }
}
