<?php

namespace App\Console\Commands;

use App\Enums\RecordStatusType;
use App\Models\DailyRecord;
use App\Support\Helper;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;

class CloseExpiredDailyRecords extends Command
{
    // (기본 운영) php artisan daily-records:close-expired
    // (로컬 수동) php artisan daily-records:close-expired --use-scheduled-ended-at
    protected $signature = 'daily-records:close-expired
        {--use-scheduled-ended-at : Record scheduled_day_ends_at as ended_at instead of the actual close time.}';

    protected $description = 'Close active daily records whose scheduled end time has passed.';

    public function handle(): int
    {
        $now = Helper::getNowDateTime();
        $endedAt = $this->option('use-scheduled-ended-at')
            ? DB::raw('scheduled_day_ends_at')
            : $now;

        $closedCount = DailyRecord::query()
            ->where('record_status', RecordStatusType::ACTIVE->value)
            ->whereNotNull('scheduled_day_ends_at')
            ->where('scheduled_day_ends_at', '<=', $now)
            ->update([
                'record_status' => RecordStatusType::CLOSED->value,
                'ended_at' => $endedAt,
            ]);

        $this->info("Closed {$closedCount} expired daily records.");

        return self::SUCCESS;
    }
}
