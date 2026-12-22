# 인증과 계정 데이터

## 목적

웹과 앱의 인증 흐름을 연결하고, 기록 초기화와 회원 탈퇴의 데이터 범위를 명확히 합니다.

## 정책

- 웹은 Sanctum 세션과 쿠키로 인증합니다. 앱은 카카오 로그인 뒤 딥링크로 받은 일회용 코드를 `POST /api/oauth/mobile/exchange`에 보내 Sanctum 토큰으로 교환하고, API 요청에 Bearer 토큰을 보냅니다.
- 사용자·목표 통합 초기화는 비로그인 상태에서도 호출할 수 있습니다. 탈퇴 처리 중인 계정은 로그인·초기화·보호된 API 이용이 제한됩니다.
- **기록 초기화**는 모든 상태의 기록과 연결된 완료 스냅샷, 비활성 목표 및 비어 있는 목표 묶음을 제거합니다. 현재 활성 목표, 계정과 인증은 유지하고, 완료 시각을 기록 초기화 이력에 남깁니다.
- **회원 탈퇴**는 먼저 기록·목표·초기화 이력·인증 데이터를 정리하고 계정을 탈퇴 처리 중으로 전환합니다. 카카오 계정은 연결 해제를 거쳐 최종 삭제합니다. 후속 작업이 실패하면 스케줄러가 5분 간격으로 재시도하도록 등록돼 있습니다.

## 관련 데이터

- `users`와 `social_accounts`는 사용자와 소셜 연결을 연결합니다. `sessions`, `personal_access_tokens`, `temporary_auth_codes`는 인증 흐름에 사용합니다.
- `record_reset_histories`는 성공한 초기화의 완료 시각을 저장합니다. `daily_records` 삭제 시 `daily_record_goals`도 외래 키로 삭제됩니다. [기록 초기화 이력 스키마](../../backend/database/migrations/2026_11_29_000000_create_record_reset_histories_table.php) · [목표·기록 스키마](../../backend/database/migrations/2026_03_14_121504_create_goals_table.php)

## 수정 시 주의사항

- 사용자의 기록 범위를 바꾸면 타 계정의 데이터, 활성 목표의 보존, 이력 저장 실패 시 롤백을 함께 확인합니다. 새 사용자 종속 테이블이 생기면 초기화와 탈퇴 각각에서 유지 여부를 정합니다.
- 인증 상태가 바뀌면 앱의 사용자 상태와 위젯 캐시 정리를 확인합니다. [세션 스토어 정리](../../frontend/src/store/resetUserSessionStores.ts) · [홈 화면 위젯](home-widget.md) · [개인정보처리방침](../../docs/legal/privacy-policy.md)

## 검증 정보

2026-12-22 · 기준 커밋 `d4be179175a2fcbc44b6c62e701745a374179a3e` · 인증 라우트, 서비스, 스케줄러와 관련 테스트를 확인했습니다. [인증 서비스](../../backend/app/Services/AuthService.php) · [모바일 코드 교환](../../backend/app/Http/Controllers/MobileAuthController.php) · [사용자 상태 미들웨어](../../backend/app/Http/Middleware/EnsureActiveUser.php) · [초기화 테스트](../../backend/tests/Feature/RecordResetTest.php) · [탈퇴 테스트](../../backend/tests/Feature/WithdrawalTest.php) · [카카오 로그인 테스트](../../backend/tests/Feature/KakaoOAuthTest.php)
