<?php

namespace App\Http\Controllers;

use App\Http\Requests\BaseConditionRequest;
use App\Http\Requests\GetDailyGoalsRequest;
use App\Http\Requests\MonthRecordRequest;
use App\Http\Resources\UserDailyGoalSummaryResource;
use App\Http\Requests\SetDailyGoalRecordRequest;
use App\Http\Resources\ApiResource;
use App\Http\Resources\DailyRecordResource;
use App\Http\Resources\SetDailyGoalSummaryResource;
use App\Services\DailyRecordGoalService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;

class DailyRecordGoalController
{
    public function __construct(
        private DailyRecordGoalService $DailyRecordGoalService
    ) {}

    public function set_daily_condition(BaseConditionRequest $request) {
        /**
         * $request->all()	모든 입력 데이터를 배열로 반환
         * $request->method()	POST, GET 등 메서드 확인
         * $request->ajax()	AJAX 요청인지 확인 (True/False)
         * $request->header('User-Agent')	특정 헤더 값 가져오기
         * $request->ip()	클라이언트의 IP 주소
         * $request->file('photo')	업로드된 파일 객체 가져오기
         * $request->is('admin/*')	특정 패턴의 경로인지 확인
         */
        // $request->validate([
        //     'condition' => ['required', Rule::enum(GoalConditionType::class)]
        // ]);
        // $condition = $request->input('condition'); // 유효성 체크된 상태 FormRequest는 컨트롤러 진입 전에 이미 validation이 실행됨
        $fields = $request->validated(); // $request->validated()하면 검증된 데이터만 가져올 수 있음!!

        $user_id = $request->user()->id;

        $allData = $this->DailyRecordGoalService->set_daily_condition($user_id, $request->condition_type());
        return ApiResource::ok(new UserDailyGoalSummaryResource($allData), '오늘의 컨디션이 설정되었습니다.');
    }

    public function set_daily_goal_record(SetDailyGoalRecordRequest $request) {
        $fields = $request->validated();
        Log::debug("set_daily_goal_record - " , ['fields', $fields]);
       
        $user_id = $request->user()->id;
        $allData = $this->DailyRecordGoalService->set_daily_goal_record($user_id, $request->condition_type(), $fields['goal_title']);
        // return ApiResource::ok(DailyRecordGoalResource::collection($dailyRecordGoals), '오늘의 목표 추가');
        return ApiResource::ok(new SetDailyGoalSummaryResource($allData), '오늘의 목표 추가');
    }

    /**
     * 지금 수행할 하루의 목표와 진행 상태
     * 1. 로그인하거나 앱을 새로 열어 홈 데이터를 처음 불러올 때
     * 2. 마감 시간이 지나 기존 홈 데이터를 초기화했을 때
     * 3. 진행 중 목표를 재설정하거나 전체 기록을 초기화한 뒤 홈으로 돌아왔을 때
     * @param Request $request
     * @return \Illuminate\Http\JsonResponse
     */
    public function get_current_daily_goals(Request $request) {
        $summary = $this->DailyRecordGoalService->get_current_daily_goals($request->user()->id);
        return ApiResource::ok(new UserDailyGoalSummaryResource($summary));
    }

    public function get_daily_goals(GetDailyGoalsRequest $request) {
        $user_id = $request->user()->id;
        $date = $request->record_date(); // js에서 넘기는 걸로 변경한다. (달력 조회시에도 사용을 위함.)
        $include_streak = $request->include_streak();
    
        $allData = $this->DailyRecordGoalService->get_daily_goals($user_id, $date, $include_streak);

        return ApiResource::ok(new UserDailyGoalSummaryResource($allData), '다 가죠옴');
    }

    public function get_monthly_records(MonthRecordRequest $request) {
        $records = $this->DailyRecordGoalService->get_monthly_records(
            $request->user()->id,
            $request->year(),
            $request->month()
        );

        return ApiResource::ok(DailyRecordResource::collection($records), '월별 성공 기록 조회');
    }

}
