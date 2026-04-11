<?php

namespace Database\Seeders;

use App\Enums\GoalConditionType;
use App\Models\User;
use App\Models\UserGoal;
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
            'password' => '1234'
        ]);

        // FIXED : 추후 중복된 목표 체크하자. factory에서 정의하면 중복 값이 나올 수 있다. 
        // -> sequence() 사용 배열의 순서대로 중복 없이 값을 넣고 싶을 때 가장 확실한 방법입니다.
        UserGoal::factory()->count(3)->predefinedGoals()->create(['condition_type' => GoalConditionType::LOW]);
        UserGoal::factory()->count(3)->predefinedGoals()->create(['condition_type' => GoalConditionType::MID]);
        UserGoal::factory()->count(3)->predefinedGoals()->create(['condition_type' => GoalConditionType::HIGH]);
    }
}
