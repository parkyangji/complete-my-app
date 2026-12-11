<?php

namespace App\Console\Commands;

use App\Enums\UserStatus;
use App\Models\User;
use App\Services\AuthService;
use Illuminate\Console\Command;

/**
 * 정상 탈퇴 처리되지 않아 탈퇴 대기 계정의 소셜 연결 해제와 최종 삭제를 재시도하는 커맨드
 *
 * php artisan users:complete-withdrawals
 */
class CompletePendingWithdrawals extends Command
{
    protected $signature = 'users:complete-withdrawals';

    protected $description = '탈퇴 대기 계정의 소셜 연결 해제와 최종 삭제를 재시도합니다.';

    public function handle(AuthService $authService): int
    {
        $completed = 0;
        $pending = 0;
        User::where('status', UserStatus::WITHDRAWAL_PENDING->value)
            ->select('id')->chunkById(100, function ($users) use ($authService, &$completed, &$pending) {
                foreach ($users as $user) {
                    $authService->finish_withdrawal($user->id) ? $completed++ : $pending++;
                }
            });
        $this->info("탈퇴 완료: {$completed}, 재시도 필요: {$pending}");

        return $pending === 0 ? self::SUCCESS : self::FAILURE;
    }
}
