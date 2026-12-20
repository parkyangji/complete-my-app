<?php

namespace App\Http\Controllers;

use App\Enums\GoalConditionType;
use App\Http\Resources\ApiResource;
use App\Services\WidgetService;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class WidgetController
{
    public function __construct(private WidgetService $widget) {}

    public function show(Request $request)
    {
        return ApiResource::ok($this->widget->snapshot($request->user()->id));
    }

    public function condition(Request $request)
    {
        $fields = $request->validate([
            'record_date' => ['required', 'date_format:Y-m-d'],
            'goal_set_id' => ['required', 'integer', 'min:1'],
            'condition_type' => ['required', Rule::enum(GoalConditionType::class)],
        ]);

        return ApiResource::ok($this->widget->selectCondition(
            $request->user()->id, $fields['record_date'], $fields['goal_set_id'],
            GoalConditionType::from($fields['condition_type']),
        ));
    }

    public function goal(Request $request)
    {
        $fields = $request->validate([
            'record_date' => ['required', 'date_format:Y-m-d'],
            'record_id' => ['required', 'integer', 'min:1'],
            'goal_id' => ['required', 'integer', 'min:1'],
        ]);

        return ApiResource::ok($this->widget->completeGoal(
            $request->user()->id, $fields['record_date'], $fields['record_id'], $fields['goal_id'],
        ));
    }
}
