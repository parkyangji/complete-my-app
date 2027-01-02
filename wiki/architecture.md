# 시스템 구조와 개발 환경

## 앱 형태와 기술 스택

완벽주의 하루는 **Capacitor 기반 하이브리드 모바일 앱**입니다. React·TypeScript로 만든 화면을 iOS·Android 앱 내부의 WebView에서 실행하고, 기기 기능은 Capacitor 플러그인이나 네이티브 코드로 연결합니다. 사용자 배포 대상은 모바일 앱이며, 브라우저 기반으로 설치·실행하는 PWA와는 구분합니다. 개발 중 브라우저에서 웹 화면을 실행할 수 있어도 사용자 대상 웹 배포를 의미하지는 않습니다.

전체 기술 목록과 앱 형태 설명은 [기술 스택](../PROJECT_TECH_STACK.md)에서 관리합니다. 구현 근거는 [프런트엔드 의존성](../frontend/package.json)과 [Capacitor 설정](../frontend/capacitor.config.ts)입니다.

## 요청 흐름

| 영역 | 역할 | 구현 위치 |
| --- | --- | --- |
| React 웹과 Capacitor 앱 | 화면, Zustand 상태, API 호출과 플랫폼별 인증 전달 | [앱 초기화](../frontend/src/App.tsx) · [API 클라이언트](../frontend/src/api/api.ts) |
| Laravel 라우트·컨트롤러 | 인증 미들웨어 적용, 요청 검증, 서비스 호출, 응답 반환 | [라우트](../backend/routes/api.php) · [컨트롤러](../backend/app/Http/Controllers) |
| 서비스·매니저 | 정책 결정, 사용자 단위 잠금, 트랜잭션, DB 조회·쓰기 | [서비스](../backend/app/Services) |
| DB | MariaDB 및 Laravel 마이그레이션으로 사용자, 목표, 기록 관계 관리 | [Compose 구성](../docker-compose.yml) · [마이그레이션](../backend/database/migrations) |
| Laravel 스케줄러 | 만료 기록 마감, 탈퇴 재처리, 만료 인증 코드 정리 | [작업 등록](../backend/routes/console.php) |

앱 초기화는 `GET /api/get_login_user_daily_goals`로 사용자와 현재 기록일의 목표를 함께 가져옵니다. 홈은 `GET /api/get_current_daily_goals`에서 서버가 결정한 현재 기록일과 마감 시각을 받고, 달력 상세 조회는 `POST /api/get_daily_goals`에 선택한 날짜를 보냅니다. 웹 세션과 앱 토큰 처리의 차이는 [인증과 계정 데이터](features/account.md)를 참고합니다.

## 운영 Lightsail 요금제

| 항목 | AWS 콘솔과 Lightsail API 조회 기준 |
| --- | --- |
| 인스턴스 | `complete-my-app-api` · 서울(`ap-northeast-2`) |
| 요금제 | Small-2GB Linux (`small_3_0`), 듀얼 스택 |
| 인스턴스 기본 요금 | 월 최대 USD 12 |
| 사양 | vCPU 2개 · RAM 2GB · SSD 60GB |
| 월 데이터 전송 제공량 | 3TB (Lightsail API 표시값 3,072GB) |

수신과 송신 트래픽 모두 월 제공량에 합산됩니다. Lightsail에서 슬랙 웹훅으로 직접 보내는 HTTPS 요청은 송신 트래픽으로 집계됩니다. 제공량을 초과하면 인터넷으로 보내는 초과 전송분에 요금이 붙습니다. [Lightsail 요금표](https://aws.amazon.com/lightsail/pricing/) · [데이터 전송 과금 기준](https://docs.aws.amazon.com/lightsail/latest/userguide/amazon-lightsail-faq-data-transfer-allowance.html)

2026-12-23 00:32 KST · 기준 커밋 `c373467` · AWS CloudShell에서 `GetInstance`와 `GetBundles`로 현재 적용된 번들과 기본 요금, 전송량 한도를 확인했습니다. 12월 1일 00:00 UTC부터 조회 시점까지 인스턴스의 네트워크 지표 합계는 수신 898,377,492바이트, 송신 409,850,056바이트입니다. 이 수치는 인스턴스 네트워크 지표 기준이며 청구서의 과금 대상 전송량은 별도입니다. [Lightsail 인스턴스 세부 정보](https://ap-northeast-2.console.aws.amazon.com/lightsail/webapp/ap-northeast-2/instances/complete-my-app-api/connect)

## 로컬 실행과 검증

- 저장소 루트에서 `bash start.dev.sh`로 MariaDB 컨테이너, Laravel 개발 서버, Vite를 시작합니다. 로컬 환경과 의존성이 설정되어 있어야 합니다. 이 스크립트는 Laravel 스케줄러를 시작하지 않으므로 마감이나 탈퇴 재시도 검증 시 별도로 실행합니다. [개발 스크립트](../start.dev.sh) · [스케줄러](../backend/routes/console.php)
- `backend`에서 `php artisan test`를 실행합니다. 기본 테스트 설정은 인메모리 SQLite를 사용하므로 MariaDB에서 잠금 동작을 변경할 때는 MariaDB에서도 영향을 확인합니다. [테스트 설정](../backend/phpunit.xml)
- `frontend`에서 `npm run lint`와 `npm run build`로 프런트엔드를 확인할 수 있습니다. 앱 빌드와 실기기 확인은 [홈 화면 위젯](features/home-widget.md)과 [iOS 가이드](../docs/ios-daily-widget.md)를 참고합니다.

### 에이전트별 로컬 환경

여러 에이전트가 동시에 작업할 수 있도록 MariaDB 컨테이너(`3306`)는 함께 쓰고, DB와 개발 서버 포트는 워크트리별로 나눕니다.

| 설정 | 파일 | Codex (기본값) | Claude |
| --- | --- | --- | --- |
| `DB_DATABASE` | `backend/.env` | `complete-my-app-codex` | `complete-my-app-claude` |
| `SERVER_PORT` | `backend/.env` | 미설정(`8000`) | `8001` |
| `APP_URL` | `backend/.env` | `http://localhost:8000` | `http://localhost:8001` |
| `WEB_FRONTEND_URL`, `CORS_ALLOWED_ORIGINS`, `SANCTUM_STATEFUL_DOMAINS`의 웹 포트 | `backend/.env` | `5173` | `5174` |
| `SESSION_COOKIE` | `backend/.env` | 미설정(Laravel 기본값) | `complete_my_app_claude_session` |
| `VITE_API_URL` | `frontend/.env` | `http://localhost:8000` | `http://localhost:8001` |
| `DEV_SERVER_PORT` | `frontend/.env` | 미설정(`5173`) | `5174` |

- 에이전트를 추가할 때는 겹치지 않는 DB 이름과 포트를 정해 이 표에 기록합니다. DB를 만들고 `user` 계정에 권한을 준 뒤 `backend`에서 `php artisan migrate`를 실행합니다.
- `DEV_SERVER_PORT`를 지정하면 포트가 사용 중일 때 다른 포트로 바뀌지 않고 오류가 납니다. [Vite 설정](../frontend/vite.config.ts)
- Codex의 `frontend/.env.development.local`에도 `VITE_API_URL=http://localhost:8000`이 설정돼 있습니다. 개발 모드에서는 이 파일의 값이 `frontend/.env`보다 우선하므로, 개발용 API 주소를 바꿀 때 함께 확인합니다. 이 파일은 Git에서 제외되며 iOS·Android 모드에는 적용되지 않습니다.
- `bash stop.dev.sh`는 공유 MariaDB 컨테이너를 중지하므로 다른 에이전트의 DB 연결도 끊습니다. 실행 전에 사용자에게 확인하고, 자신의 PHP·Vite 서버만 종료하려면 자신이 실행한 `start.dev.sh` 터미널에서 `Ctrl+C`를 사용합니다. [종료 스크립트](../stop.dev.sh)
- 카카오 로그인은 해당 포트의 `/api/oauth/kakao/redirect` 주소를 카카오 개발자 콘솔에 등록해야 동작합니다.
- 쿠키는 포트가 달라도 `localhost`끼리 공유됩니다. `XSRF-TOKEN`은 이름이 같아 서로 덮어쓰므로, 두 환경에 동시에 로그인할 때는 브라우저나 프로필을 분리합니다.

### Android 개발·배포용 빌드

| 용도 | 저장소 루트에서 실행 | 스크립트 내 빌드 명령 | JS `console.log` |
| --- | --- | --- | --- |
| 개발 기기 테스트 | `bash android.dev.sh` | `KEEP_CONSOLE_LOGS=true npm run build -- --mode android` | 유지 |
| 배포 준비 | `bash android.prod.sh` | `KEEP_CONSOLE_LOGS=false npm run build -- --mode android` | 제거 |

두 스크립트는 웹 빌드와 `npx cap sync android`까지만 실행합니다. 개발용은 `KEEP_CONSOLE_LOGS=true`, 배포용은 `false`를 Vite에 전달하며 공통 로그 제거 설정을 사용합니다. `console.warn`·`console.error`는 유지합니다. Vite 모드는 둘 다 `android`이므로 `.env`, `.env.local`, `.env.android`, `.env.android.local` 중 존재하는 파일을 순서대로 읽고 뒤의 값이 앞의 값을 덮어씁니다. 실행 환경에 이미 지정된 변수는 파일보다 우선합니다. 개발·배포 API 주소를 별도로 분리하는 변경은 포함하지 않습니다.

동기화 이후 Android Studio에서 개발용은 Build Variants의 app 모듈을 debug로 선택하고 기기에서 실행합니다. 배포용은 업로드 키스토어·버전 정보를 준비하고 Generate Signed Bundle / APK에서 Android App Bundle·release를 선택해 서명된 AAB를 생성합니다. 현재 로컬 `app/build.gradle`에는 Release 서명이 없으므로 배포 서명은 별도 준비가 필요합니다. 네이티브 빌드·설치·서명·업로드는 스크립트가 실행하지 않으며 각 스크립트의 `#` 주석과 마지막 안내에 다음 작업을 적었습니다.

두 경로가 같은 웹 출력과 Android 프로젝트를 갱신하므로 배포 직전에는 반드시 배포용 스크립트를 실행합니다. `cap sync`에도 `KEEP_CONSOLE_LOGS`를 전달해 개발용은 Capacitor `loggingBehavior: 'debug'`, 배포용은 `'none'`으로 기록합니다. 변수를 지정하지 않은 직접 동기화도 `'none'`입니다. 이 설정은 별도로 작성한 Java·Kotlin 로그까지 차단하지 않습니다. Android 네이티브 실행은 이번 iOS 로그 보강 검증에 포함하지 않았습니다.

## 함수·메서드 주석

추가하거나 수정하는 함수·메서드의 선언 바로 앞에 역할을 간단히 설명하는 주석을 작성합니다. 시작 구분자 `/**`, `*`로 시작하는 설명, 종료 구분자 `*/`를 각각 별도 줄에 배치합니다.

```php
/**
 * 역할을 간단히 설명합니다.
 */
```

## 검증 정보

2027-01-02 · 기준 커밋 `3cc5e17`의 작업 트리에서 Codex DB 이름 표, 개발 모드 API 주소의 우선순위와 공유 DB 종료 주의사항을 갱신했습니다. 기존 로컬 설정·시작/종료 스크립트·Vite 설정과 문서를 대조하고 상대 파일 링크와 이번 작업 diff를 확인했습니다. 문서만 수정했으며 서버 실행·종료, DB 작업과 테스트·빌드는 수행하지 않았습니다.

2026-12-22 · 기준 커밋 `d4be179175a2fcbc44b6c62e701745a374179a3e` · 라우트, 설정, 실행 스크립트와 테스트 설정을 확인했습니다.

2026-12-23 · 사용자 요청에 따라 여러 줄 함수·메서드 주석 규칙과 예시를 추가하고 문서 diff를 확인했습니다.

2027-01-01 · 기준 커밋 `3c4731d` · Capacitor 의존성과 설정을 확인하고, 사용자 설명에 따라 앱 전용 배포 방침과 하이브리드 앱·PWA의 차이를 문서화했습니다. 문서만 수정했으며 빌드·테스트와 스토어 배포 상태 확인은 실행하지 않았습니다.

Android 개발·배포 스크립트 분리 작업은 Bash 문법과 변경 diff를 정적으로 확인했습니다. 사용자 요청으로 웹·네이티브 빌드, Capacitor 동기화, 기기 실행, 커밋·푸시는 보류했습니다.

사용자 결정에 따라 iOS·Android 스크립트의 네이티브 빌드 자동 실행을 제거하고 웹 빌드·동기화까지만 유지했습니다. 다음 Debug·Release 선택과 서명·배포 절차는 각 스크립트 주석·마지막 안내에 명시했습니다. Bash 문법과 변경 diff만 확인했으며 실제 빌드·동기화·기기 실행·서명 발급·커밋·푸시는 수행하지 않았습니다.

2027-01-02 · 기준 커밋 `9429a16` · 에이전트별 로컬 환경을 분리했습니다. Claude 워크트리에서 전용 DB 마이그레이션, `8001`·`5174` 서버 응답, CORS와 세션 쿠키 이름을 확인했고, 백엔드 테스트와 프런트엔드 타입 검사·빌드를 실행했습니다. `DEV_SERVER_PORT`가 없으면 `5173`을 쓰는 것도 확인했습니다. 두 환경의 동시 실행, 화면 로그인, 카카오 로그인은 확인하지 않았습니다.
