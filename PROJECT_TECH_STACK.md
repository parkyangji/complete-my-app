# Project Tech Stack

이 문서는 현재 `/complete-my-app` 프로젝트에서 사용 중인 개발 기술을 정리한 문서입니다.

## 전체 구조

- Frontend: React 19, TypeScript, Vite
- Backend: Laravel 12, PHP 8.2
- Database: MariaDB
- Authentication: Laravel Sanctum + Session/Cookie 기반 인증
- State Management: Zustand
- Styling: Tailwind CSS 4
- Routing: React Router 7
- Icons: Font Awesome
- Loading UI: react-spinners
- Local Dev Environment: Docker Compose, Bash Script

## Frontend

- Framework: React 19
- Language: TypeScript
- Build Tool: Vite 7
- Router: React Router 7
- State Management: Zustand
- Styling: Tailwind CSS 4
- Icons: Font Awesome
- Utility: nanoid
- Loading Spinner: react-spinners
- Lint: ESLint 9

주요 위치:

- `frontend/package.json`
- `frontend/src/`

## Backend

- Framework: Laravel 12
- Language: PHP 8.2
- Authentication: Laravel Sanctum
- Session Driver: database
- Queue Driver: database
- Cache Store: database
- ORM: Eloquent
- API Style: Laravel API Resource 기반 JSON 응답
- Test Framework: PHPUnit 11

주요 위치:

- `backend/composer.json`
- `backend/app/`
- `backend/routes/api.php`

## Database

- Main DB: MariaDB 10.6
- ORM Mapping: Eloquent Models
- Migration Management: Laravel Migrations

주요 테이블:

- `users`
- `user_goals`
- `daily_records`
- `daily_record_goals`
- `sessions`
- `cache`
- `jobs`

## Authentication / Security

- 인증 방식: 세션 + 쿠키 기반 로그인
- CSRF 처리: Sanctum CSRF Cookie 사용
- CORS 처리: 커스텀 Laravel 미들웨어
- 로그인 상태 전달: `credentials: include` 기반 요청

관련 파일:

- `backend/config/sanctum.php`
- `backend/app/Http/Middleware/cors.php`
- `frontend/src/api/api.ts`

## Infra / DevOps

- Container: Docker Compose
- DB Container: MariaDB
- Dev Script:
  - `start.dev.sh`
  - `stop.dev.sh`

관련 파일:

- `docker-compose.yml`
- `start.dev.sh`

## 현재 기준 요약

- Front: React + TypeScript + Vite
- Back: Laravel + PHP
- DB: MariaDB
- Auth: Sanctum 기반 세션 인증
- State: Zustand
- Style: Tailwind CSS

