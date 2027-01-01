# API Specification

이 문서는 `/Users/parkyangji/Documents/complete-my-app` 프로젝트의 현재 코드 기준 API 명세입니다.

기준 소스:

- `backend/routes/api.php`
- `backend/app/Http/Controllers/*`
- `backend/app/Http/Requests/*`
- `backend/app/Http/Resources/*`
- `frontend/src/api/api.ts`

## Overview

- Base URL: `http://localhost:8000`
- API Prefix: `/api`
- 인증 방식: Laravel Sanctum + 세션/쿠키 기반 인증
- 주요 Content-Type: `application/json`
- 프론트엔드 요청 특징:
  - 브라우저 쿠키 전송을 위해 `credentials: include` 사용
  - 상태 변경 요청 전 `GET /sanctum/csrf-cookie` 호출 필요
  - CSRF 토큰은 `X-XSRF-TOKEN` 헤더로 전송

## Authentication Flow

세션 기반 인증이므로 로그인 전에 아래 흐름을 따르는 것이 전제입니다.

1. `GET /sanctum/csrf-cookie`
2. `POST /api/register` 또는 `POST /api/login`
3. 이후 보호 API 호출 시 쿠키 포함
4. 로그아웃 시 `POST /api/logout`

### 카카오 브라우저 콜백의 취소·재접근

- `GET /api/oauth/kakao/redirect`의 일반 브라우저 요청이 취소되거나, 필수 필드 검증에 실패하거나, 사용·만료된 인증 요청으로 돌아온 경우 오류 문서 대신 앱으로 리다이렉트합니다.
- 현재 웹 세션의 사용자가 활성 계정이면 설정된 프런트엔드 기본 주소로 복귀합니다. 로그인되지 않았거나 탈퇴 대기 계정이면 `/login?oauth_error=cancelled` 또는 `/login?oauth_error=retry`로 이동해 안내합니다.
- 복귀 대상은 서버의 `app.web_frontend_url`로 결정하며 요청의 외부 복귀 주소를 사용하지 않습니다.
- 잘못된 인증 요청으로 새 로그인을 성립시키지 않습니다. `state`의 만료·일회용 검증은 유지하며 재사용된 `state`에서 카카오 토큰을 다시 교환하지 않습니다. 정상적인 새 요청은 기존 세션이 있어도 원래 인증 절차를 수행합니다.
- `Accept: application/json` 호출은 기존 계약을 유지합니다. 취소는 HTTP `400`, 필드·인증 코드 검증 실패는 HTTP `422`입니다. 정상 웹 로그인과 모바일 코드 교환 흐름도 유지합니다.

## Common Response Shape

이 프로젝트는 Laravel `JsonResource`를 사용하고 있어서 실제 응답은 한 번 더 `data`로 감싸집니다.

```json
{
  "data": {
    "success": true,
    "message": "메시지",
    "content": {},
    "errors": null
  }
}
```

### Fields

- `data.success`: 비즈니스 처리 성공 여부
- `data.message`: 사용자 메시지
- `data.content`: 실제 응답 데이터
- `data.errors`: 검증 오류 상세

프론트 코드에서는 이를 다음 타입으로 소비합니다.

```ts
interface ApiNormalizedResponse<T> {
  ok: boolean;
  state: number;
  data: ApiResponse<T>;
}
```

실제 API 명세의 핵심 payload는 `data.content` 기준으로 보는 것이 가장 실용적입니다.

## Enums

### `condition_type`

- `low`
- `mid`
- `high`

### `record_status`

- `active`: 현재 진행 중인 오늘 기록
- `reset`: 같은 날 컨디션 재선택 또는 목표 재설정으로 종료된 기록
- `closed`: 해당 컨디션의 오늘 목표를 모두 완료한 기록

## Data Schemas

### User

```json
{
  "username": "yang",
  "nickname": "양",
  "phone": "010-1234-5678",
  "onboarding_seen_at": null
}
```

사용자 응답의 `onboarding_seen_at`은 가이드 확인 전에는 `null`, 확인 후에는 UTC ISO 8601 시각입니다. 기존 회원은 도입 마이그레이션 시각을 저장해 자동 안내 대상에서 제외합니다. 이 값은 가입·로그인·초기 조회·모바일 코드 교환 등 `UserResource`를 사용하는 응답에 포함됩니다.

### Goal Item Request

목표 설정 요청에서만 사용됩니다.

```json
{
  "id": "nanoid-generated-id",
  "content": "물 마시기"
}
```

### User Goal

```json
{
  "condition_type": "low",
  "goal_title": "물 마시기",
  "is_active": true
}
```

### Daily Record Goal

```json
{
  "daily_record_id": 1,
  "user_goal_id": 10,
  "goal_title_snapshot": "물 마시기",
  "condition_type_snapshot": "low"
}
```

### Daily Goals Summary

```json
{
  "selected_today_condition": "low",
  "is_success": false,
  "daily_record_goals": [],
  "user_goals": []
}
```

## Endpoints

### 앱 초기 사용자·목표 통합 조회

- Method: `GET`
- Path: `/api/get_login_user_daily_goals`
- 세션 쿠키 또는 모바일 Bearer 토큰으로 현재 사용자를 확인합니다. 비로그인 접근도 허용하며, 탈퇴 대기 계정은 HTTP `403`입니다.
- `data.content.user`: 로그인 사용자 정보. 비로그인이면 `null`입니다.
- `data.content.daily_goals`: 현재 하루의 목표 요약. 로그인 사용자는 기록이 없어도 빈 요약과 현재 하루의 기준값을 받으며, 비로그인이면 `null`입니다.
- 최초 실행 시 CSRF 초기화 후 이 API를 한 번 호출합니다. CORS 연결 테스트는 초기 로딩에서 호출하지 않습니다.
- 모바일 로그인 콜백은 코드 교환과 토큰 저장 후 통합 조회를 실행합니다. 실행 URL과 이벤트의 동일 코드는 중복 교환하지 않습니다.
- 마감·목표 재설정·기록 초기화 이후에는 기존 `/api/get_current_daily_goals`로 목표만 갱신합니다.

### 이용 가이드 확인 저장

- Method: `POST`
- Path: `/api/mark_onboarding_seen`
- 인증: 웹 세션 쿠키 또는 모바일 Bearer 토큰. 비로그인은 HTTP `401`, 탈퇴 대기 계정은 HTTP `403`입니다.
- 요청 본문은 없습니다. 사용자 ID와 확인 시각은 클라이언트에서 받지 않습니다.
- 완료와 건너뛰기는 동일한 API를 사용합니다. 최초 확인 시각만 서버 시각으로 저장하며 중복 요청은 원래 시각을 유지합니다.
- 성공: HTTP `200`, `data.content.user`에 갱신된 사용자 정보가 반환됩니다.
- 조회나 로그인만으로 확인 상태를 바꾸지 않습니다. 로그인 전 미리보기나 마이페이지 재열람에서는 호출하지 않습니다.
- 프런트엔드는 저장 성공 후 사용자 스토어를 갱신하고 화면을 이동합니다. 실패하면 가이드를 유지하고 재시도를 허용합니다.
- 초기 사용자 조회가 끝난 미확인 신규 계정은 `/onboarding`으로 자동 이동합니다. 완료 저장 성공 후 `/setup`, 건너뛰기 저장 성공 후 `/`로 이동합니다.
- 로그인 화면과 마이페이지의 `/guide`는 미리보기이며 확인 저장 API를 호출하지 않고 진입 화면으로 돌아갑니다. 약관·정책과 미리보기는 자동 안내 이동 대상에서 제외합니다.

### 현재 수행할 하루 조회 (홈)

- Method: `GET`
- Path: `/api/get_current_daily_goals`
- Auth: 필요
- 요청 날짜 없음. 서버가 사용자별 마감 시간을 기준으로 현재 하루를 판단합니다.
- 응답: `get_daily_goals`와 같은 요약 구조이며, 연속 기록도 포함합니다.
- `record_date`, `scheduled_day_ends_at`: 실제 기록의 날짜와 저장된 마감 시각입니다. 기록이 없으면 둘 다 `null`입니다.
- `current_record_date`, `current_day_ends_at`: 서버가 판단한 현재 하루의 날짜와 마감 시각입니다. 기록이 없어도 반환되며, 프론트는 `current_day_ends_at`에 홈을 다시 조회합니다. 마감 전 기록은 상태(active/reset/closed)와 관계없이 저장된 값을 기준으로 사용합니다.
- 예: 마감이 `03:00:00`인 경우 12월 3일 02:59:59까지 12월 2일 기록을 사용하고, 03:00:00부터 12월 3일 기록을 사용합니다.
- 기존 기록은 저장된 마감 시각을 따릅니다. 마감 설정 변경이나 목표 재설정·컨디션 재선택으로 진행 중인 하루의 마감 시각이 바뀌지 않습니다. 이미 마감된 하루는 설정 변경으로 다시 열리지 않습니다.
- 목표 완료도 같은 서버 기준을 사용합니다. 진행 중인 기록이 없거나 마감된 경우 HTTP `409`를 반환합니다. 이미 성공한 하루의 컨디션 재선택도 HTTP `409`입니다.
- 캘린더는 별도로 `POST /api/get_daily_goals`에 `record_date` (`Y-m-d`)와 선택적인 `include_streak`를 전달합니다. 선택한 날짜를 현재 하루로 변환하지 않습니다.

### 1. CORS Test

- Method: `GET`
- Path: `/api/test-cors`
- Auth: 불필요

#### Response

```json
{
  "data": {
    "success": true,
    "message": "CORS 테스트 성공! Laravel API에서 응답을 받았습니다.",
    "content": null,
    "errors": null
  }
}
```

### 2. Register

- Method: `POST`
- Path: `/api/register`
- Auth: 불필요
- Middleware: `web`

#### Request Body

```json
{
  "username": "yang",
  "password": "secret123",
  "nickname": "양",
  "phone": "010-1234-5678"
}
```

#### Validation Rules

- `username`: required, string, max 255
- `password`: required, string
- `nickname`: required, string
- `phone`: required, string

#### Success Response

```json
{
  "data": {
    "success": true,
    "message": null,
    "content": {
      "user": {
        "username": "yang",
        "nickname": "양",
        "phone": "010-1234-5678"
      }
    },
    "errors": null
  }
}
```

### 3. Login

- Method: `POST`
- Path: `/api/login`
- Auth: 불필요
- Middleware: `web`

#### Request Body

```json
{
  "username": "yang",
  "password": "secret123"
}
```

#### Validation Rules

- `username`: required, string
- `password`: required, string

#### Success Response

```json
{
  "data": {
    "success": true,
    "message": "로그인 성공하셨습니다.",
    "content": {
      "user": {
        "username": "yang",
        "nickname": "양",
        "phone": "010-1234-5678"
      }
    },
    "errors": null
  }
}
```

#### Failure Response

아이디 또는 비밀번호가 일치하지 않으면 HTTP `200` 상태로 아래 응답을 반환합니다.

```json
{
  "data": {
    "success": false,
    "message": "아이디 또는 비밀번호가 틀렸습니다.",
    "content": null,
    "errors": null
  }
}
```

### 4. Logout

- Method: `POST`
- Path: `/api/logout`
- Auth: 필요
- Middleware: `web`, `auth:sanctum`

#### Request Body

없음

#### Success Response

```json
{
  "data": {
    "success": true,
    "message": "로그아웃 되었습니다.",
    "content": null,
    "errors": null
  }
}
```

### 5. Save User Goals

- Method: `POST`
- Path: `/api/user_goals_store`
- Auth: 필요
- Middleware: `web`, `auth:sanctum`

사용자가 `low`, `mid`, `high` 컨디션별 목표 리스트를 한 번에 저장합니다.
저장 시 기존 활성 목표는 모두 비활성화되고, 오늘 기록도 `reset` 처리됩니다.

#### Request Body

```json
{
  "low": [
    { "id": "a1", "content": "물 마시기" },
    { "id": "a2", "content": "10분 스트레칭" }
  ],
  "mid": [
    { "id": "b1", "content": "30분 산책" }
  ],
  "high": [
    { "id": "c1", "content": "운동 1시간" }
  ]
}
```

#### Validation Rules

- `low`: required, array
- `low.*.id`: required, string, max 50
- `low.*.content`: required, string, max 100
- `mid`: required, array
- `mid.*.id`: required, string, max 50
- `mid.*.content`: required, string, max 100
- `high`: required, array
- `high.*.id`: required, string, max 50
- `high.*.content`: required, string, max 100

#### Success Response

```json
{
  "data": {
    "success": true,
    "message": "목표 설정이 완료되었습니다.",
    "content": null,
    "errors": null
  }
}
```

### 6. Set Daily Condition

- Method: `POST`
- Path: `/api/set_daily_condition`
- Auth: 필요
- Middleware: `web`, `auth:sanctum`

선택한 오늘의 컨디션으로 `daily_records`를 새로 만들고, 해당 컨디션의 활성 목표 목록을 반환합니다.
같은 날짜에 기존 `active` 또는 `closed` 기록이 있으면 `reset` 처리됩니다.

#### Request Body

```json
{
  "condition_type": "low"
}
```

#### Validation Rules

- `condition_type`: required, enum(`low | mid | high`)

#### Success Response

```json
{
  "data": {
    "success": true,
    "message": "오늘의 컨디션이 설정되었습니다. 컨디션에 따른 목표값 반환",
    "content": [
      {
        "condition_type": "low",
        "goal_title": "물 마시기",
        "is_active": true
      }
    ],
    "errors": null
  }
}
```

### 7. Get Daily Goals

- Method: `POST`
- Path: `/api/get_daily_goals`
- Auth: 필요
- Middleware: `web`, `auth:sanctum`

요청한 `record_date` 기준 최신 유효 기록(`active` 또는 `closed`)을 조회합니다.
기록이 없으면 빈 구조를 반환합니다.

#### Request Body

```json
{ "record_date": "2026-12-02", "include_streak": false }
```

#### Success Response

```json
{
  "data": {
    "success": true,
    "message": "다 가죠옴",
    "content": {
      "selected_today_condition": "low",
      "is_success": false,
      "daily_record_goals": [
        {
          "daily_record_id": 1,
          "user_goal_id": 10,
          "goal_title_snapshot": "물 마시기",
          "condition_type_snapshot": "low"
        }
      ],
      "user_goals": [
        {
          "condition_type": "low",
          "goal_title": "물 마시기",
          "is_active": true
        }
      ]
    },
    "errors": null
  }
}
```

#### Empty State Response

```json
{
  "data": {
    "success": true,
    "message": "다 가죠옴",
    "content": {
      "selected_today_condition": null,
      "is_success": false,
      "daily_record_goals": [],
      "user_goals": []
    },
    "errors": null
  }
}
```

### 8. Set Daily Goal Record

- Method: `POST`
- Path: `/api/set_daily_goal_record`
- Auth: 필요
- Middleware: `web`, `auth:sanctum`

사용자가 오늘의 목표 하나를 완료 처리할 때 호출합니다.
`daily_record_goals`에는 스냅샷이 저장되며, 같은 목표는 중복 저장되지 않습니다.
해당 컨디션의 모든 목표를 완료하면 `daily_records.is_success = true`, `record_status = closed`로 전환됩니다.

#### Request Body

```json
{
  "condition_type": "low",
  "goal_title": "물 마시기"
}
```

#### Validation Rules

- `condition_type`: required, enum(`low | mid | high`)
- `goal_title`: required, string, max 100

#### Success Response

```json
{
  "data": {
    "success": true,
    "message": "오늘의 목표 추가",
    "content": {
      "is_success": false,
      "daily_record_goals": [
        {
          "daily_record_id": 1,
          "user_goal_id": 10,
          "goal_title_snapshot": "물 마시기",
          "condition_type_snapshot": "low"
        }
      ]
    },
    "errors": null
  }
}
```

#### All Goals Completed Response

```json
{
  "data": {
    "success": true,
    "message": "오늘의 목표 추가",
    "content": {
      "is_success": true,
      "daily_record_goals": [
        {
          "daily_record_id": 1,
          "user_goal_id": 10,
          "goal_title_snapshot": "물 마시기",
          "condition_type_snapshot": "low"
        }
      ]
    },
    "errors": null
  }
}
```

## Error Responses

### Validation Error

검증 실패 시 HTTP `422`.

```json
{
  "data": {
    "success": false,
    "message": "올바른 형식이 아닙니다.",
    "content": null,
    "errors": {
      "goal_title": [
        "The goal title field is required."
      ]
    }
  }
}
```

### Authentication Error

보호 API를 비로그인 상태로 호출하면 HTTP `401`.

테스트 코드에서는 상태 코드만 검증하고 있으며, 현재 `bootstrap/app.php`와 `ErrorHandler` 구현상 401/403/404/500 응답 바디는 커스텀 envelope가 항상 보장되지는 않습니다. 따라서 현재 연동 기준으로는 상태 코드 기반 처리도 함께 고려하는 것이 안전합니다.

## Business Rules

- 목표 설정 API는 기존 활성 목표를 모두 비활성화하고 새 목표 세트를 저장합니다.
- 목표 재설정 시 오늘 기록도 함께 `reset` 처리됩니다.
- 오늘 컨디션을 다시 선택하면 이전 오늘 기록은 `reset`되고 새 `active` 기록이 생성됩니다.
- 목표 완료 기록은 `daily_record_id + user_goal_id` 조합으로 유일합니다.
- 오늘 목표를 전부 완료하면 하루 기록은 자동으로 성공 처리됩니다.
- `get_daily_goals`는 오늘 날짜의 가장 최신 `active` 또는 `closed` 기록을 기준으로 응답합니다.

## Route Summary

| Method | Path | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/api/test-cors` | No | CORS 연결 테스트 |
| `POST` | `/api/register` | No | 회원가입 |
| `POST` | `/api/login` | No | 로그인 |
| `POST` | `/api/logout` | Yes | 로그아웃 |
| `POST` | `/api/user_goals_store` | Yes | 컨디션별 목표 저장 |
| `POST` | `/api/set_daily_condition` | Yes | 오늘의 컨디션 선택 |
| `GET` | `/api/get_current_daily_goals` | Yes | 사용자 마감 기준 현재 목표/기록 조회 |
| `POST` | `/api/get_daily_goals` | Yes | 지정 날짜 목표/기록 조회 |
| `POST` | `/api/set_daily_goal_record` | Yes | 오늘 목표 1건 완료 처리 |

## Notes

- 프론트엔드 타입 정의에는 `RegisterRequest`에 `name` 필드가 남아 있지만, 백엔드 회원가입 API는 `name`을 받지 않습니다.
- 로그인 실패는 HTTP `401`이 아니라 HTTP `200` + `success: false`로 처리됩니다.
- 모든 보호 API는 세션 인증이므로 Bearer 토큰 방식이 아니라 쿠키 기반 호출이 필요합니다.

## iOS 홈 화면 위젯

세 API는 `auth:sanctum`과 활성 계정 확인을 사용하며, 정상 응답은 동일한 `data.content` 스냅샷을 반환합니다.

| 메서드 | 경로 | 입력 및 동작 |
|---|---|---|
| GET | `/api/widget` | 서버 기준 현재 기록일과 체크리스트를 조회합니다. |
| POST | `/api/widget/condition` | `record_date`, `goal_set_id`, `condition_type`으로 현재 기록일의 최초 컨디션을 선택합니다. |
| POST | `/api/widget/goal` | `record_date`, `record_id`, `goal_id`로 해당 목표를 완료합니다. |

스냅샷은 `record_date`, `deadline_at`(ISO 8601), `record_id`, `goal_set_id`, `condition`, `status`, `goals`를 포함합니다. 목표 항목은 `id`, `title`, `completed`로 구성합니다. 현재 기록이 없으면 `record_id`, `condition`, `status`는 `null`이고, 사용자의 현재 목표가 없으면 `goal_set_id`도 `null`입니다. 이미 반영된 같은 조작은 현재 스냅샷을 반환합니다. 날짜, 기록 또는 목표가 변경된 요청은 HTTP 409로 거절하고 위젯이 최신 상태를 다시 조회합니다.
