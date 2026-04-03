<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class AllUserDailyGoalsResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'has_today_condition' => $this['has_today_condition'],
            'daily_record' => $this['daily_record']
                ? new DailyRecordResource($this['daily_record'])
                : null,
            'user_goals' => $this['user_goals']
                ? UserGoalsResource::collection($this['user_goals'])
                : null
        ];
    }
}
