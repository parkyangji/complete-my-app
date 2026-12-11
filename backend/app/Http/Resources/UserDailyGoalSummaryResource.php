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
            'record_date' => $this['record_date'], // 하루 기록 일자
            'scheduled_day_ends_at' => $this['scheduled_day_ends_at'], // 기록 마감 일자
            'daily_record_goals' => DailyRecordGoalResource::collection($this['daily_record_goals']),
            'user_goals' => UserGoalResource::collection($this['user_goals']),
            'streak_count' => $this['streak_count'],
            'current_record_date' => $this['current_record_date'], // 현재 기록 일자
            'current_day_ends_at' => $this['current_day_ends_at'], // 사용자 마감 시간으로 계산된 기록이 끝나는 시각
        ];
    }
}
