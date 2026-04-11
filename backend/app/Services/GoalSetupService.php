<?php

namespace App\Services;

use App\Enums\GoalConditionType;
use App\Enums\RecordStatusType;
use App\Models\DailyRecord;
use App\Models\UserGoal;
use App\Support\Helper;
use Illuminate\Support\Facades\DB;

class GoalSetupService {

  public function register(int $user_id, array $fields) {
    DB::transaction(function () use ($user_id, $fields) {
        // daily_records 오늘 기록중인 데이터가 있다면 기록 상태를 변경해야한다.
        DailyRecord::where(['user_id' => $user_id, 'record_date' => Helper::getNowDate()])->update([
            'record_status' => RecordStatusType::RESET,
            'ended_at' => now()
        ]);
        // 현재 true인 것들만 비활성화 후
        UserGoal::where(['user_id' => $user_id, 'is_active' => true])->update([
            'is_active' => false,
        ]);
        // 추가 등록 
        foreach (GoalConditionType::cases() as $type) {
            $conditionType = $type->value;
            $goals = $fields[$conditionType] ?? [];

            foreach ($goals as $index => $goal) {
                UserGoal::create([
                    'user_id' => $user_id,
                    'condition_type' => $conditionType,
                    'goal_title' => $goal['content'],
                    'is_active' => true,
                ]);
            }
        }
    });
  }
  
}