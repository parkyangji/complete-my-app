<?php

use App\Support\Helper;
use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schedule;

/**
 * 스케쥴러 로컬 테스트
 * php artisan daily-records:close-expired
 *
 * 스케쥴러 확인
 * php artisan schedule:list
 * php artisan schedule:run
 *
 * 스케쥴러 실행
 * php artisan schedule:work
 */

// Artisan 명령어를 등록하고, 스케줄러를 설정할 수 있습니다.
Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');

// 탈퇴 대기 계정의 연결 해제 및 최종 삭제 재시도
Schedule::command('users:complete-withdrawals')->everyFiveMinutes()->withoutOverlapping();

// 마감 예정 일시
Schedule::command('daily-records:close-expired')
    ->cron('0 0-3 * * *') // 매일 0시부터 3시까지 매 시간마다 실행
    ->withoutOverlapping();

// 임시 인증 코드 만료 처리
Schedule::call(function () {
    DB::table('temporary_auth_codes')
        ->where('expires_at', '<', Helper::getNowDateTime()->subDay())
        ->delete();
})->hourly()->name('temporary-auth-codes:prune')->withoutOverlapping();
