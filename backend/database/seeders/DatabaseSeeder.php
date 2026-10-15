<?php

namespace Database\Seeders;

use App\Enums\GoalConditionType;
use App\Enums\RecordStatusType;
use App\Models\DailyRecord;
use App\Models\DailyRecordGoal;
use App\Models\User;
use App\Models\UserGoal;
use App\Models\UserGoalSet;
use Carbon\CarbonImmutable;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed the application's database.
     * database/seeders/DatabaseSeeder.php 파일은 모든 시딩의 시작점입니다. 작성한 시더를 이곳에 호출해야 합니다.
     * 
     * 완전 초기화 + 시드 실행	php artisan migrate:fresh --seed
     * 기존 데이터 유지 + 시드만 추가	php artisan db:seed
     */
    public function run(): void
    {
        // User::factory(10)->create();
        $user = User::factory()->create([
            // 'name' => 'test',
            // 'email' => 'test@example.com',
            'nickname' => 'test',
            'phone' => '01000000000',
            'username' => 'test',
            'password' => '1234',
            'profile_url' => url(config('app.default_profile_image_path')),
        ]);

        UserGoalSet::query()->create([
            'user_id' => $user->id,
        ]);

        // FIXED : 추후 중복된 목표 체크하자. factory에서 정의하면 중복 값이 나올 수 있다. 
        // -> sequence() 사용 배열의 순서대로 중복 없이 값을 넣고 싶을 때 가장 확실한 방법입니다.
        UserGoal::factory()->count(3)->predefinedGoals()->create(['user_id' => $user->id, 'condition_type' => GoalConditionType::LOW]);
        UserGoal::factory()->count(3)->predefinedGoals()->create(['user_id' => $user->id, 'condition_type' => GoalConditionType::MID]);
        UserGoal::factory()->count(3)->predefinedGoals()->create(['user_id' => $user->id, 'condition_type' => GoalConditionType::HIGH]);
        

        $recentDailyRecordCases = [
            ['days_ago' => 6, 'condition_type' => GoalConditionType::LOW, 'is_success' => true],
            ['days_ago' => 5, 'condition_type' => GoalConditionType::MID, 'is_success' => true],
            ['days_ago' => 4, 'condition_type' => GoalConditionType::HIGH, 'is_success' => false],
            ['days_ago' => 3, 'condition_type' => GoalConditionType::LOW, 'is_success' => true],
            ['days_ago' => 2, 'condition_type' => GoalConditionType::MID, 'is_success' => false],
            ['days_ago' => 1, 'condition_type' => GoalConditionType::HIGH, 'is_success' => true],
            ['days_ago' => 0, 'condition_type' => GoalConditionType::LOW, 'is_success' => false],
        ];

        foreach ($recentDailyRecordCases as $case) {
            $recordDate = CarbonImmutable::today()->subDays($case['days_ago']);
            $conditionType = $case['condition_type'];
            $isSuccess = $case['is_success'];

            $dailyRecord = DailyRecord::query()->create([
                'user_id' => $user->id,
                'selected_condition_type' => $conditionType,
                'user_goal_set_id' => 1,
                'is_success' => $isSuccess,
                'record_date' => $recordDate->toDateString(),
                'record_status' => $isSuccess ? RecordStatusType::CLOSED : RecordStatusType::ACTIVE,
                'ended_at' => $isSuccess ? $recordDate->endOfDay() : null,
                'scheduled_day_ends_at' => $recordDate->endOfDay(),
            ]);

            $userGoals = UserGoal::query()
                ->where('user_id', $user->id)
                ->where('condition_type', $conditionType)
                ->where('is_active', true)
                ->get();

            $recordedGoals = $isSuccess ? $userGoals : $userGoals->take(1);

            foreach ($recordedGoals as $userGoal) {
                DailyRecordGoal::query()->create([
                    'daily_record_id' => $dailyRecord->id,
                    'user_goal_id' => $userGoal->id,
                    'goal_title_snapshot' => $userGoal->goal_title,
                    'condition_type_snapshot' => $userGoal->condition_type,
                ]);
            }
        }
    }
}
