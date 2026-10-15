<?php

use App\Http\Controllers\AuthController;
use App\Http\Controllers\DailyRecordGoalController;
use App\Http\Controllers\GoalSetupController;
use App\Http\Resources\ApiResource;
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
Route::get('/oauth/kakao/redirect', [AuthController::class, 'kakao_redirect'])->middleware('web');
Route::get('/get_init_user', [AuthController::class, 'get_init_user'])->middleware('web');

Route::middleware(['web', 'auth:sanctum'])->group(function () {
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::post('/user_goals_store', [GoalSetupController::class, 'user_goals_store']);
    Route::post('/set_daily_condition', [DailyRecordGoalController::class, 'set_daily_condition']);
    Route::post('/get_daily_goals', [DailyRecordGoalController::class, 'get_daily_goals']);
    Route::get('/get_all_user_goals', [GoalSetupController::class, 'get_all_user_goals']);
    Route::post('/get_monthly_records', [DailyRecordGoalController::class, 'get_monthly_records']);
    Route::post('/set_daily_goal_record', [DailyRecordGoalController::class, 'set_daily_goal_record']);
    Route::get('/get_my_page_summary', [AuthController::class, 'get_my_page_summary']);
    Route::post('/set_user_day_ends_at', [AuthController::class, 'set_user_day_ends_at']);
    Route::post('/update_profile', [AuthController::class, 'update_profile']);
});

// 🛡️ 보호된 라우트: 'auth:sanctum' 미들웨어는 세션 인증을 자동으로 처리합니다.
Route::middleware('auth:sanctum')->group(function () {
    // Route::get('/user', function (Request $request) {
    //     return $request->user();
    // });
    // Route::post('/logout', [AuthController::class, 'logout']);
});
