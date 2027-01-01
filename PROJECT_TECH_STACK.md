# Project Tech Stack

이 문서는 현재 `/complete-my-app` 프로젝트에서 사용 중인 개발 기술을 정리한 문서입니다.

## 전체 구조

- 앱 형태: Capacitor 기반 하이브리드 모바일 앱 (사용자 배포 대상은 iOS·Android 앱)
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

## 앱 형태와 Capacitor

하이브리드 앱은 웹 기술로 만든 화면을 네이티브 앱 내부의 WebView에서 실행하고, 필요한 기기 기능을 네이티브 코드와 연결하는 앱입니다. 이 프로젝트는 React·TypeScript로 화면과 동작을 구현하고, Capacitor로 iOS·Android 앱에 포함하는 방식입니다.

- 화면 실행: 앱 내부의 WebView에서 React 화면을 실행합니다.
- 기기 기능: Capacitor 플러그인이나 플랫폼별 네이티브 코드로 연결합니다.
- 배포 방침: 사용자에게는 모바일 앱으로만 배포합니다. 개발 중 브라우저에서 실행할 수 있다는 점과 사용자 대상 웹 배포는 구분합니다.
- PWA와의 차이: PWA는 브라우저를 기반으로 설치·실행하는 웹앱입니다. 우리 앱은 Capacitor의 네이티브 앱 안에서 실행하는 하이브리드 앱이며, 앱 배포를 위해 PWA 구성이 필요한 것은 아닙니다.

기술 문서에서는 **Capacitor 기반 하이브리드 모바일 앱**, 사용자 안내에서는 **모바일 앱**이라고 표현합니다.

관련 파일: [프런트엔드 의존성](frontend/package.json) · [Capacitor 설정](frontend/capacitor.config.ts) (`webDir: 'dist'`)

## Frontend

- Framework: React 19
- Native Runtime: Capacitor (iOS·Android)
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

- App: Capacitor 기반 하이브리드 모바일 앱
- Front: React + TypeScript + Vite
- Back: Laravel + PHP
- DB: MariaDB
- Auth: Sanctum 기반 세션 인증
- State: Zustand
- Style: Tailwind CSS

## 앱 형태 설명 검증 정보

2027-01-01 · 기준 커밋 `3c4731d` · `frontend/package.json`의 Capacitor core·iOS·Android 의존성과 `frontend/capacitor.config.ts`의 웹 빌드 결과물 경로를 확인했습니다. 앱만 배포한다는 방침은 사용자 설명을 기준으로 기록했습니다. 문서만 수정했으며 빌드·테스트와 스토어 배포 상태 확인은 실행하지 않았습니다. 기존 기술 스택의 다른 항목은 이번 검증 범위에 포함하지 않았습니다.

