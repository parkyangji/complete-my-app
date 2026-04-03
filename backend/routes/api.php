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

// Laravel에서 세션은 보통 web 미들웨어 그룹에만 붙어 api에서 사용하려면 middleware('web') 적용 필요
Route::post('/register', [AuthController::class, 'register'])->middleware('web'); 
Route::post('/login', [AuthController::class, 'login'])->middleware('web'); 
Route::post('/logout', [AuthController::class, 'logout'])->middleware('web');

Route::post('/user_goals_store', [GoalSetupController::class, 'user_goals_store'])->middleware('web');

Route::post('/set_daily_condition', [DailyRecordGoalController::class, 'set_daily_condition'])->middleware('web');
// Route::get('/get_daily_goals_record', [DailyRecordGoalController::class, 'get_daily_goals_record'])->middleware('web');
// Route::get('/get_user_condition_goals', [DailyRecordGoalController::class, 'get_user_condition_goals'])->middleware('web');
Route::get('/get_daily_goals', [DailyRecordGoalController::class, 'get_daily_goals'])->middleware('web');

// 🛡️ 보호된 라우트: 'auth:sanctum' 미들웨어는 세션 인증을 자동으로 처리합니다.
Route::middleware('auth:sanctum')->group(function () {
    // Route::get('/user', function (Request $request) {
    //     return $request->user();
    // });
    // Route::post('/logout', [AuthController::class, 'logout']);
});