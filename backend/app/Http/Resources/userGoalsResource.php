<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class userGoalsResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'condition_type' => $this->condition_type,
            'goal_title' => $this->goal_title,
            'is_active' => $this->is_active,
        ];
    }
}
