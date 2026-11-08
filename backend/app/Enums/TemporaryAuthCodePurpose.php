<?php

namespace App\Enums;

enum TemporaryAuthCodePurpose: string
{
    case KAKAO_OAUTH_STATE = 'kakao_oauth_state';
    case MOBILE_TOKEN_EXCHANGE = 'mobile_token_exchange';
}
