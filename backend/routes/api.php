<?php

use App\Http\Controllers\AuthController;
use App\Http\Controllers\DailyRecordGoalController;
use App\Http\Controllers\GoalSetupController;
use App\Http\Controllers\KakaoAuthController;
use App\Http\Controllers\MobileAuthController;
use App\Http\Controllers\WidgetController;
use App\Http\Resources\ApiResource;
use App\Http\Middleware\EnsureActiveUser;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

Route::get('/test-cors', function (Request $request) {
    // 성공 응답
    // return response()->json([
    //     'message' => 'CORS 테스트 성공! Laravel API에서 응답을 받았습니다.',
    //     'server_time' => now()->toDateTimeString(),
    // ]);
    return ApiResource::ok(null, 'CORS 테스트 성공! Laravel API에서 응답을 받았습니다.');
});

// Laravel에서 routes/api.php는 기본적으로 이런 식의 stateless API 용도로 설계되어 있지만, Sanctum을 사용하여 세션 기반 인증도 충분히 구현할 수 있습니다.
// stateless = 서버가 이전 요청을 기억하지 않음, stateful = 서버가 세션 등을 통해 이전 요청 상태를 기억함
Route::post('/register', [AuthController::class, 'register'])->middleware('web');
Route::post('/check_username', [AuthController::class, 'check_username']);
Route::post('/login', [AuthController::class, 'login'])->middleware('web');
Route::get('/oauth/kakao/start', [KakaoAuthController::class, 'start'])->middleware('web');
Route::get('/oauth/kakao/redirect', [KakaoAuthController::class, 'redirect'])->middleware('web');
Route::post('/oauth/mobile/exchange', [MobileAuthController::class, 'exchange'])->middleware('throttle:10,1');
Route::get('/get_init_user', [AuthController::class, 'get_init_user'])->middleware(EnsureActiveUser::class);
Route::get('/get_login_user_daily_goals', [AuthController::class, 'get_login_user_daily_goals'])->middleware(EnsureActiveUser::class);

Route::middleware(['auth:sanctum', EnsureActiveUser::class])->group(function () {
    Route::post('/withdraw', [AuthController::class, 'withdraw']);
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::post('/user_goals_store', [GoalSetupController::class, 'user_goals_store']);
    Route::post('/set_daily_condition', [DailyRecordGoalController::class, 'set_daily_condition']);
    Route::post('/get_daily_goals', [DailyRecordGoalController::class, 'get_daily_goals']);
    Route::get('/get_current_daily_goals', [DailyRecordGoalController::class, 'get_current_daily_goals']);
    Route::get('/get_all_user_goals', [GoalSetupController::class, 'get_all_user_goals']);
    Route::post('/get_monthly_records', [DailyRecordGoalController::class, 'get_monthly_records']);
    Route::post('/set_daily_goal_record', [DailyRecordGoalController::class, 'set_daily_goal_record']);
    Route::get('/get_my_page_summary', [AuthController::class, 'get_my_page_summary']);
    Route::post('/set_user_day_ends_at', [AuthController::class, 'set_user_day_ends_at']);
    Route::post('/update_profile', [AuthController::class, 'update_profile']);
    Route::post('/mark_onboarding_seen', [AuthController::class, 'mark_onboarding_seen']);
    Route::post('/reset_records', [AuthController::class, 'reset_records']);
    Route::get('/widget', [WidgetController::class, 'show']);
    Route::post('/widget/condition', [WidgetController::class, 'condition']);
    Route::post('/widget/goal', [WidgetController::class, 'goal']);
});
