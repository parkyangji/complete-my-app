<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class SetDailyGoalSummaryResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'is_success' => $this['is_success'],
            'record_status' => $this['record_status'],
            'daily_record_goals' => DailyRecordGoalResource::collection($this['daily_record_goals']),
            'streak_count' => $this['streak_count'],
        ];
    }
}
