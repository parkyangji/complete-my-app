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
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'user_id' => 1, 
            'condition_type' => $this->faker->randomElement(GoalConditionType::cases()),
            'goal_title' => $this->faker->randomElement([
                '스쿼트 50개 하기', 
                '영단어 20개 외우기', 
                '물 2리터 마시기', 
                '블로그 포스팅 1개'
            ]),
            'is_active' => true
        ];
    }
}
