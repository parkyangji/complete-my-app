<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

// 라라벨의 **API Resource(JsonResource)**는 한마디로 **"데이터 모델(DB)과 클라이언트(응답) 사이의 변환 계층(Transformation Layer)"**입니다.
// 리소스는 사용자에게 어떤 모양으로 데이터를 보여줄지
class UserResource extends JsonResource
{
    /**
     * 사용자 정보와 계정별 가이드 확인 시각을 API 응답으로 변환한다.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            // 'id'    => $this->id,
            // 'name'  => $this->name,
            // 'email' => $this->email,
            'username' => $this->username,
            'nickname' => $this->nickname,
            'phone' => $this->phone,
            'created_at' => $this->created_at?->toDateString(),
            'onboarding_seen_at' => $this->onboarding_seen_at?->toISOString(),
            'profile_url' => $this->profile_url,
            'default_profile_url' => url(config('app.default_profile_image_path')),
        ];
    }
}
