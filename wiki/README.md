# 완벽주의 하루 프로젝트 위키

완벽주의 하루는 사용자가 컨디션에 맞는 목표를 정하고, 하루 동안 목표를 수행한 뒤 성공 기록을 확인하는 앱입니다.

## 작업별로 찾아보기

| 작업 | 먼저 읽을 문서 |
| --- | --- |
| 개발 환경, 요청 흐름, 테스트, 함수·메서드 주석 규칙 | [시스템 구조와 개발 환경](architecture.md) |
| 오늘의 기록일, 마감 설정, 자동 마감, 연속 성공 | [하루 마감과 기록일](features/daily-closing.md) |
| LOW·MID·HIGH 목표, 컨디션 재선택, 과거 목표 조회 | [컨디션과 일일 목표](features/daily-goals.md) |
| 웹·앱 로그인, 기록 초기화, 회원 탈퇴 | [인증과 계정 데이터](features/account.md) |
| 홈 화면 위젯, 오래된 위젯 요청, 실기기 검증 | [홈 화면 위젯](features/home-widget.md) |
| 운영 API 오류 수집과 슬랙 알림 | [운영 API 오류 슬랙 알림](operations/slack-error-alerts.md) |
| 운영 기본 배포와 PR별 특별 작업 | [운영 배포 가이드](operations/deployment.md) |

## 진행 중인 작업

- [ ] [운영 API 오류 슬랙 알림](operations/slack-error-alerts.md) · 실시간 감시 코드와 로컬 테스트, 슬랙 웹훅 발급을 완료했습니다. 운영 `.env` 입력과 테스트 수신 확인, systemd 서비스 설치가 남아 있습니다.
- [ ] [운영 기본 배포](operations/deployment.md) · 의존성 설치·캐시 갱신 스크립트의 운영 검증이 필요합니다. 코드 갱신은 사용자가 수행하고 특별 작업은 PR에 안내합니다.
- [ ] [GitHub Actions 적용](operations/deployment.md#추후-작업-github-actions-적용) · PR 테스트·빌드 자동화와 수동 버튼 기반 운영 배포는 추후 진행합니다.

## 기존 문서

- API 계약을 참고한 뒤 현재 라우트와 응답 구현을 확인합니다. [API 명세](../API_SPEC.md) · [Laravel API 라우트](../backend/routes/api.php)
- 도구와 라이브러리 구성은 기술 스택 문서와 의존성 파일에서 확인합니다. [기술 스택](../PROJECT_TECH_STACK.md) · [프런트엔드 의존성](../frontend/package.json) · [백엔드 의존성](../backend/composer.json)
- iOS 빌드·서명 절차와 서비스 공개 문서는 기존 가이드에서 관리합니다. [iOS 위젯 가이드](../docs/ios-daily-widget.md) · [법적 문서](../docs/legal/README.md)

## 문서 작성과 검증

1. 작업을 시작할 때 이 목차에서 관련 문서를 고릅니다. 정책을 바꾸기 전에 연결된 코드, 마이그레이션, 테스트를 현재 브랜치에서 확인합니다.
2. 기능 문서는 목적, 정책, 관련 데이터, 수정 시 주의사항, 검증 정보 순서로 씁니다. 문서에서 설명하는 정책의 구현 파일과 관련 기능을 상대 링크로 연결합니다. 기획 단계의 내용은 상태와 출처를 함께 남깁니다.
3. 작업이 끝나면 diff에서 영향을 받은 정책이나 계약을 확인해 관련 문서를 갱신합니다. 새 문서는 이 목차에도 연결합니다. 확인한 기준 커밋, 날짜, 코드와 테스트의 검증 범위를 남깁니다.

저장소 작업 규칙은 [AGENTS.md](../AGENTS.md)에서 관리합니다.
