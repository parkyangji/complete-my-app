<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class DailyRecordGoalResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'daily_record_id' => $this->daily_record_id,
            'user_goal_id' => $this->user_goal_id,
            'goal_title_snapshot' => $this->goal_title_snapshot,
            'condition_type_snapshot' => $this->condition_type_snapshot,
        ];
    }
}
