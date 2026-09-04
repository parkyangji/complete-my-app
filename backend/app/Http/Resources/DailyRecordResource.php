<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class DailyRecordResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [ // 모델로 전달 받으면 ->
            'selected_condition_type' => $this->selected_condition_type,
            'is_success' => $this->is_success,
            'memo' => $this->memo,
            'record_date' => $this->record_date?->toDateString(),
        ];
    }
}
