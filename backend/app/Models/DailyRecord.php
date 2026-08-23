<?php

namespace App\Models;

use App\Enums\GoalConditionType;
use App\Enums\RecordStatusType;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

// 모델은 단수형, 테이블은 자동으로 복수형 매핑됨 <> DB 테이블 snake_case 복수형
class DailyRecord extends Model
{

    protected $fillable = [
        'user_id',
        'selected_condition_type',
        'is_success',
        'memo',
        'record_date',
        'record_status',
        'ended_at',
        'scheduled_day_ends_at'
    ];

    protected $casts = [
        'selected_condition_type' => GoalConditionType::class,
        'is_success' => 'boolean',
        'record_date' => 'date',
        'record_status' => RecordStatusType::class,
        'scheduled_day_ends_at' => 'datetime',
        'ended_at' => 'datetime'
    ];

    /**
     * 이 일별 기록을 소유한 사용자
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /**
     * 하루에 연결된 목표 수행 목록
     */
    public function dailyRecordGoals(): HasMany
    {
        return $this->hasMany(DailyRecordGoal::class);
    }
}
