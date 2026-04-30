<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class MonthSuccessRecordResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'selected_condition_type' => $this->selected_condition_type,
            'is_success' => $this->is_success,
            'memo' => $this->memo,
            'record_date' => $this->record_date?->toDateString(),
            'daily_record_goals' => DailyRecordGoalResource::collection($this->whenLoaded('dailyRecordGoals')),
        ];
    }
}
