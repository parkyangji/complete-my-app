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
  "phone": "010-1234-5678"
}
```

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

- Method: `GET`
- Path: `/api/get_daily_goals`
- Auth: 필요
- Middleware: `web`, `auth:sanctum`

오늘 날짜 기준 최신 유효 기록(`active` 또는 `closed`)을 조회합니다.
기록이 없으면 빈 구조를 반환합니다.

#### Request Body

없음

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
| `GET` | `/api/get_daily_goals` | Yes | 오늘 목표/기록 조회 |
| `POST` | `/api/set_daily_goal_record` | Yes | 오늘 목표 1건 완료 처리 |

## Notes

- 프론트엔드 타입 정의에는 `RegisterRequest`에 `name` 필드가 남아 있지만, 백엔드 회원가입 API는 `name`을 받지 않습니다.
- 로그인 실패는 HTTP `401`이 아니라 HTTP `200` + `success: false`로 처리됩니다.
- 모든 보호 API는 세션 인증이므로 Bearer 토큰 방식이 아니라 쿠키 기반 호출이 필요합니다.
