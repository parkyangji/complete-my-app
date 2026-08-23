<?php

namespace App\Console\Commands;

use App\Enums\RecordStatusType;
use App\Models\DailyRecord;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;

class CloseExpiredDailyRecords extends Command
{
    protected $signature = 'daily-records:close-expired';

    protected $description = 'Close active daily records whose scheduled end time has passed.';

    public function handle(): int
    {
        // 마감 예정 일시에 진행중인 일정이 있다면 record_status를 closed로 변경하고 ended_at에 마감 예정 일시를 기록한다. 그리고 js에서도 하루 관련 storage를 초기화하도록 한다.
        $closedCount = DailyRecord::query()
            ->where('record_status', RecordStatusType::ACTIVE->value)
            ->whereNotNull('scheduled_day_ends_at')
            ->where('scheduled_day_ends_at', '<=', now())
            ->update([
                'record_status' => RecordStatusType::CLOSED->value,
                'ended_at' => now(),
            ]);

        $this->info("Closed {$closedCount} expired daily records.");

        return self::SUCCESS;
    }
}
