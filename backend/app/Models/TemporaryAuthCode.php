<?php

namespace App\Models;

use App\Enums\AuthClientType;
use App\Enums\TemporaryAuthCodePurpose;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class TemporaryAuthCode extends Model
{
    protected $fillable = [
        'purpose',
        'token_hash',
        'client_type',
        'user_id',
        'metadata',
        'expires_at',
        'consumed_at',
    ];

    protected function casts(): array
    {
        return [
            'purpose' => TemporaryAuthCodePurpose::class, // 임시 코드 목적
            'client_type' => AuthClientType::class, // 인증 클라이언트 타입
            'metadata' => 'array',
            'expires_at' => 'datetime',
            'consumed_at' => 'datetime',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function isExpired(): bool
    {
        return $this->expires_at->isPast();
    }

    public function isConsumed(): bool
    {
        return $this->consumed_at !== null;
    }
}
