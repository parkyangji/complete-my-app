# 시스템 구조와 개발 환경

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

## 함수·메서드 주석

추가하거나 수정하는 함수·메서드의 선언 바로 앞에 역할을 간단히 설명하는 주석을 작성합니다. 시작 구분자 `/**`, `*`로 시작하는 설명, 종료 구분자 `*/`를 각각 별도 줄에 배치합니다.

```php
/**
 * 역할을 간단히 설명합니다.
 */
```

## 검증 정보

2026-12-22 · 기준 커밋 `d4be179175a2fcbc44b6c62e701745a374179a3e` · 라우트, 설정, 실행 스크립트와 테스트 설정을 확인했습니다.

2026-12-23 · 사용자 요청에 따라 여러 줄 함수·메서드 주석 규칙과 예시를 추가하고 문서 diff를 확인했습니다.
