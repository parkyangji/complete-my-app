<?php

namespace App\Http\Controllers;

use App\Http\Requests\GoalSetupRequest;
use App\Http\Resources\ApiResource;
use App\Services\GoalService;
use Illuminate\Routing\Controller;
use Illuminate\Support\Facades\Log;
use Illuminate\Validation\ValidationException;

class GoalSetupController extends Controller
{
    // private GoalService $goalService; // 선언만 함. 의존성 주입 X
    public function __construct(
        // 멤버 변수 선언 + 생성자 주입 + 값 할당을 동시에 처리
        protected GoalService $goalService
    ) {}

    public function user_goals_store (GoalSetupRequest $request) {
        $fields = $request->validated(); // 이미 '자동 검증'을 통과했다는 뜻입니다.
        
        $userId = $request->user()->id;
        $this->goalService->register($userId, $fields);

        return ApiResource::ok(null, '목표 설정이 완료되었습니다.');
    }
}
