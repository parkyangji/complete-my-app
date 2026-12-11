<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Third Party Services
    |--------------------------------------------------------------------------
    |
    | This file is for storing the credentials for third party services such
    | as Mailgun, Postmark, AWS and more. This file provides the de facto
    | location for this type of information, allowing packages to have
    | a conventional file to locate the various service credentials.
    |
    */

    'postmark' => [
        'key' => env('POSTMARK_API_KEY'),
    ],

    'resend' => [
        'key' => env('RESEND_API_KEY'),
    ],

    'ses' => [
        'key' => env('AWS_ACCESS_KEY_ID'),
        'secret' => env('AWS_SECRET_ACCESS_KEY'),
        'region' => env('AWS_DEFAULT_REGION', 'us-east-1'),
    ],

    'slack' => [
        'notifications' => [
            'bot_user_oauth_token' => env('SLACK_BOT_USER_OAUTH_TOKEN'),
            'channel' => env('SLACK_BOT_USER_DEFAULT_CHANNEL'),
        ],
    ],

    'kakao' => [ // 카카오 로그인 관련 설정
        'admin_key' => env('KAKAO_ADMIN_KEY'),
        'unlink_uri' => 'https://kapi.kakao.com/v1/user/unlink',
        'rest_api_key' => env('KAKAO_REST_API_KEY'),
        'client_secret' => env('KAKAO_CLIENT_SECRET'),
        'redirect_uri' => env('KAKAO_REDIRECT_URI'),
        'authorization_uri' => 'https://kauth.kakao.com/oauth/authorize',
        'request_token_uri' => 'https://kauth.kakao.com/oauth/token',
        'user_info_uri' => 'https://kapi.kakao.com/v2/user/me',
    ],

];
