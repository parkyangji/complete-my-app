<?php

namespace App\Http\Controllers;

use App\Http\Requests\AuthLoginRequest;
use App\Http\Requests\AuthRegisterRequest;
use App\Http\Requests\UpdateProfileRequest;
use App\Http\Resources\ApiResource;
use App\Http\Resources\UserMyPageSummaryResource;
use App\Http\Resources\UserResource;
use App\Services\AuthService;
use Illuminate\Http\Request;
use Illuminate\Routing\Controller;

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
        // $this->authService->logoutAllDevices($request->user());
        $this->authService->logout();

        // 🔐 세션 파기 + CSRF 토큰 재생성(중요)
        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return ApiResource::ok(null, '로그아웃 되었습니다.');
    }

    public function get_my_page_summary(Request $request) {
        $user = $request->user();
        $summary = $this->authService->get_my_page_summary($user);

        return ApiResource::ok(new UserMyPageSummaryResource($summary));
    }

    public function get_init_user(Request $request)
    {
        $user = $request->user();
        return ApiResource::ok([
            'user' => ($user) ? new UserResource($user) : null,
        ]);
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

    public function kakao_redirect(Request $request)
    {
        $code = $request->query('code');
        // PENDING: 카카오 로그인 리디렉션 에러 처리 로직 추가 필요 및 사용자 정보 보안 강화
        if (!$code) {
            
        }

        // 토큰 발급 요청
        $result = $this->authService->send_kakao_login_code($code);
        if (!$result) {
            
        }

        // 토큰으로 사용자 정보 가져오기 및 로그인 처리
        $this->authService->login_kakao_user($result);

        $request->session()->regenerate();

        // home 페이지로 리디렉션 => 앱 최초 로드시 세션 로그인 정보를 가져옴
        return redirect()->away(
            rtrim(config('app.frontend_url'), '/')
        );
    }
}
