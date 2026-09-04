<?php

namespace Database\Factories;

use App\Enums\GoalConditionType;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Models\UserGoal>
 */
class UserGoalFactory extends Factory
{
    /**
     * UserGoal::factory()->create(); 시 기본적으로 넣을 것
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'user_id' => 1, 
            // 'condition_type' => $this->faker->randomElement(GoalConditionType::cases()),
            // 'goal_title' => $this->faker->unique()->randomElement([
            //     '스쿼트 50개 하기', 
            //     '영단어 20개 외우기', 
            //     '물 2리터 마시기', 
            //     '블로그 포스팅 1개',
            //     '명상 10분 하기',
            //     '스트레칭 하기'
            // ]),
            'is_active' => true,
            'user_goal_set_id' => 1
        ];
    }

    public function predefinedGoals(): self
    {
        return $this->state(fn (array $attributes) => [
            // randomElement: 배열 안에서 무작위로 하나를 고릅니다.
            // unique(): 이전에 뽑았던 값은 다시 뽑지 않도록 보장합니다.
            'goal_title' => $this->faker->unique()->randomElement([
                '스쿼트 50개 하기', 
                '영단어 20개 외우기', 
                '물 2리터 마시기', 
                '블로그 포스팅 1개',
                '인스타 포스팅 1개',
                '유튜브 포스팅 1개',
                '명상 10분',
                '글짓기 10분',
                '걷기 30분',
                '조깅 10분',
                '영어 회화 10분',
                '오픽 모의 10분',
                '인강 듣기 30분',
            ]),
        ]);
    }
}
