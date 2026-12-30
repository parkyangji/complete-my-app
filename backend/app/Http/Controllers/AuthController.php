<?php

namespace App\Http\Controllers;

use App\Http\Requests\AuthLoginRequest;
use App\Http\Requests\AuthRegisterRequest;
use App\Http\Requests\UpdateProfileRequest;
use App\Http\Resources\ApiResource;
use App\Http\Resources\UserMyPageSummaryResource;
use App\Http\Resources\UserResource;
use App\Http\Resources\UserDailyGoalSummaryResource;
use App\Services\AuthService;
use Illuminate\Http\Request;
use Illuminate\Routing\Controller;
use Illuminate\Support\Facades\Auth;

// 리소스 컨트롤러 표준 메서드
// index - 전체 목록 보기
// create - 작성 페이지(폼) 보여주기
// store - 새로운 데이터 저장하기
// show - 특정 데이터 상세 보기
// edit - 수정 페이지(폼) 보여주기
// update - 기존 데이터 수정하기
// destroy - 데이터 삭제하기
class AuthController extends Controller
{
    public function __construct(
        // 해당 컨트롤러를 상속받은 자식 컨트롤러에서도 $this->GoalSetupService를 그대로 사용할 수 있게 합니다.
        private AuthService $authService
    ) {}

    public function register(AuthRegisterRequest $request) {
        $fields = $request->validated();
        $result = $this->authService->register($fields);

        return ApiResource::ok([
            'user' => new UserResource($result['user']),
            // 'token' => $result['token'],
        ]);  
    }

    public function check_username(Request $request) {
        $fields = $request->validate([
            'username' => 'required|string|max:255',
        ]);

        $exists = $this->authService->usernameExists($fields['username']);

        if ($exists) {
            return ApiResource::fail('이미 사용 중인 아이디입니다.');
        }
        return ApiResource::ok(null, '사용 가능한 아이디입니다.');
    }

    public function login(AuthLoginRequest $request){
        $fields = $request->validated();
        $user = $this->authService->login($fields);

        if (!$user) {
            return ApiResource::fail('아이디 또는 비밀번호가 틀렸습니다.');
        }

        // 🔐 세션 재발급(중요) - 세션 고정(Session Fixation) 공격 방지
        $request->session()->regenerate(); // 인증된 laravel_session가 전달됨.

        return ApiResource::ok([
            'user' => new UserResource($user),
            // 'token' => $result['token'],
        ], '로그인 성공하셨습니다.');
    }

    public function logout(Request $request){
        $session = $request->hasSession() ? $request->session() : null;
        $this->authService->logout($request->user(), $session);

        return ApiResource::ok(null, '로그아웃 되었습니다.');
    }

    public function get_my_page_summary(Request $request) {
        $user = $request->user();
        $summary = $this->authService->get_my_page_summary($user);

        return ApiResource::ok(new UserMyPageSummaryResource($summary));
    }

    public function reset_records(Request $request)
    {
        $history = $this->authService->reset_records($request->user()->id);

        return ApiResource::ok(null, '전체 기록이 초기화됐어요.');
    }

    public function get_init_user(Request $request)
    {
        $user = $request->user('sanctum');
        return ApiResource::ok([
            'user' => $user ? new UserResource($user) : null,
        ]);
    }

    public function get_login_user_daily_goals(Request $request)
    {
        $result = $this->authService->get_login_user_daily_goals($request->user('sanctum'));
        return ApiResource::ok([
            'user' => $result['user'] ? new UserResource($result['user']) : null,
            'daily_goals' => $result['daily_goals'] ? new UserDailyGoalSummaryResource($result['daily_goals']) : null,
        ]);
    }

    /**
     * 로그인한 계정의 가이드 확인을 저장하고 사용자 정보를 반환한다.
     */
    public function mark_onboarding_seen(Request $request)
    {
        $user = $this->authService->mark_onboarding_seen($request->user());

        return ApiResource::ok([
            'user' => new UserResource($user),
        ], '이용 가이드 확인이 저장되었습니다.');
    }

    public function withdraw(Request $request)
    {
        $completed = $this->authService->withdraw($request->user()->id);

        // 삭제된 사용자에게 remember_token을 재저장하지 않도록 세션만 무효화한다.
        if ($request->hasSession()) {
            $request->session()->invalidate();
            $request->session()->regenerateToken();
        }
        Auth::forgetGuards();

        return ApiResource::ok([
            'status' => $completed ? 'completed' : 'withdrawal_pending',
        ], $completed
            ? '회원 탈퇴가 완료됐어요.'
            : '탈퇴 요청이 접수됐어요. 연결 해제 및 데이터 정리를 진행하고 있어요.',
            $completed ? 200 : 202);
    }

    public function set_user_day_ends_at(Request $request) {
        $fields = $request->validate([
            'day_ends_at' => 'required|string|date_format:H:i:s',
        ]);

        $user = $request->user();
        $this->authService->set_user_day_ends_at($user, $fields['day_ends_at']);

        return ApiResource::ok(null, '하루 마감 시간이 성공적으로 설정되었습니다.');
    }

    public function update_profile(UpdateProfileRequest $request) {
        $user = $request->user();
        $nickname = $request->validated('nickname');

        $user = $this->authService->update_profile($user, $nickname);

        return ApiResource::ok([
            'user' => new UserResource($user),
        ], '프로필이 성공적으로 변경되었습니다.');
    }

}
