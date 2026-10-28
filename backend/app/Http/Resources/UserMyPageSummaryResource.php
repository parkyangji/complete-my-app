<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class UserMyPageSummaryResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'day_ends_at' => $this['day_ends_at'], // 하루 마감 시간,
            'profile_url' => $this['profile_url'], // 사용자 프로필 이미지가 없으면 null
        ];
    }
}
