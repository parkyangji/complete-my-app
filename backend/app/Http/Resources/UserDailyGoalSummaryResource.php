<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class UserDailyGoalSummaryResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'selected_today_condition' => $this['selected_today_condition'],
            'is_success' => $this['is_success'],
            'record_status' => $this['record_status'],
            'scheduled_day_ends_at' => $this['scheduled_day_ends_at'],
            'daily_record_goals' => DailyRecordGoalResource::collection($this['daily_record_goals']),
            'user_goals' => UserGoalResource::collection($this['user_goals']),
            'streak_count' => $this['streak_count'],
        ];
    }
}
