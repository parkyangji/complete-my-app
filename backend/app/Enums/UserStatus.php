<?php

namespace App\Enums;

enum UserStatus: string
{
    case ACTIVE = 'active';
    case WITHDRAWAL_PENDING = 'withdrawal_pending';
}
