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
        $closedCount = DailyRecord::query()
            ->where('record_status', RecordStatusType::ACTIVE->value)
            ->whereNotNull('scheduled_day_ends_at')
            ->where('scheduled_day_ends_at', '<=', now())
            ->update([
                'record_status' => RecordStatusType::CLOSED->value,
                'ended_at' => DB::raw('scheduled_day_ends_at'),
            ]);

        $this->info("Closed {$closedCount} expired daily records.");

        return self::SUCCESS;
    }
}
