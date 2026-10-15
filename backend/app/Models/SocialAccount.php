<?php

namespace App\Models;

use App\Enums\SocialAccountType;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class SocialAccount extends Model
{
    protected $fillable = [
        'user_id',
        'provider_name',
        'provider_id'
    ];

    protected $casts = [
        'provider_name' => SocialAccountType::class,
    ];

    public function user() : BelongsTo {
        return $this->belongsTo(User::class);
    }

}
