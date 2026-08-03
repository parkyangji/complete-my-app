<?php

namespace App\Http\Controllers;

use App\Http\Requests\GoalSetupRequest;
use App\Http\Resources\ApiResource;
use App\Http\Resources\UserGoalResource;
use App\Services\GoalSetupService;
use Illuminate\Http\Request;
use Illuminate\Routing\Controller;

class GoalSetupController extends Controller
{
    // private GoalSetupService $GoalSetupService; // 선언만 함. 의존성 주입 X
    public function __construct(
        // 멤버 변수 선언 + 생성자 주입 + 값 할당을 동시에 처리
        private GoalSetupService $GoalSetupService
    ) {}

    public function user_goals_store (GoalSetupRequest $request) {
        $fields = $request->validated(); // 이미 '자동 검증'을 통과했다는 뜻입니다.
        
        $userId = $request->user()->id;
        // TODO : 2026.04.12 목표 설정 이후 재설정시 편의 기능 추가 필요 (폼에 기존 내용 복붙 or 부분만 수정할 수 있도록)
        $this->GoalSetupService->register($userId, $fields);

        return ApiResource::ok(null, '목표 설정이 완료되었습니다.');
    }

    public function get_all_user_goals(Request $request) {
        $user_id = $request->user()->id;
        $user_goals = $this->GoalSetupService->get_all_user_goals($user_id);
        return ApiResource::ok(UserGoalResource::collection($user_goals));
    }
}
