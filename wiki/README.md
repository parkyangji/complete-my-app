# 완벽주의 하루 프로젝트 위키

완벽주의 하루는 사용자가 컨디션에 맞는 목표를 정하고, 하루 동안 목표를 수행한 뒤 성공 기록을 확인하는 앱입니다.

## 작업별로 찾아보기

| 작업 | 먼저 읽을 문서 |
| --- | --- |
| 기술 스택, Capacitor 기반 하이브리드 앱, PWA와의 차이 | [기술 스택](../PROJECT_TECH_STACK.md) · [앱 형태](architecture.md#앱-형태와-기술-스택) |
| 개발 환경, 요청 흐름, 테스트, 함수·메서드 주석 규칙 | [시스템 구조와 개발 환경](architecture.md) |
| 오늘의 기록일, 마감 설정, 자동 마감, 연속 성공 | [하루 마감과 기록일](features/daily-closing.md) |
| LOW·MID·HIGH 목표, 컨디션 재선택, 과거 목표 조회 | [컨디션과 일일 목표](features/daily-goals.md) |
| 웹·앱 로그인, 기록 초기화, 회원 탈퇴 | [인증과 계정 데이터](features/account.md) |
| 홈 화면 위젯, 오래된 위젯 요청, 실기기 검증 | [홈 화면 위젯](features/home-widget.md) |
| 운영 API 오류 수집과 슬랙 알림 | [운영 API 오류 슬랙 알림](operations/slack-error-alerts.md) |
| 운영 기본 배포와 PR별 특별 작업 | [운영 배포 가이드](operations/deployment.md) |
| App Store·Google Play 배포 전 로그인·탈퇴 보강 | [스토어 배포 전 보강](operations/store-readiness.md) |
| 추가 유료 서비스 없이 DB 백업·PC 보관 | [운영 DB 백업](operations/backup.md) |

## 진행 중인 작업

- [ ] [운영 API 오류 슬랙 알림](operations/slack-error-alerts.md) · 실시간 감시 코드와 로컬 테스트, 슬랙 웹훅 발급을 완료했습니다. 실제 수신 확인이 남아 있으며, 운영 systemd 감시 서비스 설치·활성화는 사용자 결정으로 추후 진행합니다.
- [ ] [운영 기본 배포](operations/deployment.md) · 의존성 설치·캐시 갱신 스크립트의 운영 검증이 필요합니다. 코드 갱신은 사용자가 수행하고 특별 작업은 PR에 안내합니다.
- [ ] [운영 서비스 등록](operations/deployment.md#추후-작업-운영-서비스-등록) · systemd 감시 서비스 설치·활성화와 Laravel 스케줄러의 cron 등록은 사용자 결정으로 추후 진행합니다.
- [ ] [운영 DB 백업 설정](operations/backup.md#추후-작업) · DB 백업 후 기존 PC·외장 저장장치에 보관하는 방법을 정리했습니다. 실제 백업 설정·전송·복원 검증은 추후 진행하며 S3·유료 스냅샷은 도입하지 않습니다.
- [ ] [GitHub Actions 적용](operations/deployment.md#추후-작업-github-actions-적용) · PR 테스트·빌드 자동화와 수동 버튼 기반 운영 배포는 추후 진행합니다.

## 추가 작업 예정

- [ ] [스토어 배포 전 보강](operations/store-readiness.md) · 인증정보 로그 정리는 사용자 완료 보고에 따라 체크했습니다. 다음은 탈퇴 완료·운영 재시도 확인이며, iOS 로그인 방식 확정·개인정보 문서 정리·배포본 검증이 남아 있습니다. 전체 보강은 진행 중입니다.

- [ ] Google 광고 수익화 연동 · 사용자 요청으로 추가한 예정 작업입니다. 앱 내 광고는 [Google AdMob](https://support.google.com/admob/answer/9234653?hl=ko)을 우선 검토하고, 웹 광고는 AdSense 적용 여부를 검토합니다. Google Ads는 서비스 홍보용 광고 집행 도구로 구분합니다([공식 안내](https://support.google.com/adsense/answer/76231?hl=ko)). 적용 플랫폼, 광고 형식·노출 위치, 개인정보·동의 요건은 구현 전에 정하며, SDK 연동과 테스트 광고·실기기 검증은 추후 진행합니다.

- [ ] 다국어 지원 및 글로벌 배포 시도 · 사용자 요청으로 추가한 예정 작업입니다. 화면 문구·알림·위젯의 다국어 지원과 날짜·시간 등 지역별 표시를 준비한 뒤 글로벌 배포를 시도합니다. 지원 언어와 대상 국가는 추후 정하며, 번역·언어 전환 검증과 스토어 소개·스크린샷·법적 문서 현지화, 국가별 출시 요건 검토는 배포 전에 진행합니다.

## 기존 문서

- API 계약을 참고한 뒤 현재 라우트와 응답 구현을 확인합니다. [API 명세](../API_SPEC.md) · [Laravel API 라우트](../backend/routes/api.php)
- 도구와 라이브러리 구성은 기술 스택 문서와 의존성 파일에서 확인합니다. [기술 스택](../PROJECT_TECH_STACK.md) · [프런트엔드 의존성](../frontend/package.json) · [백엔드 의존성](../backend/composer.json)
- iOS 빌드·서명 절차와 서비스 공개 문서는 기존 가이드에서 관리합니다. [iOS 위젯 가이드](../docs/ios-daily-widget.md) · [법적 문서](../docs/legal/README.md)

## 문서 작성과 검증

1. 작업을 시작할 때 이 목차에서 관련 문서를 고릅니다. 정책을 바꾸기 전에 연결된 코드, 마이그레이션, 테스트를 현재 브랜치에서 확인합니다.
2. 기능 문서는 목적, 정책, 관련 데이터, 수정 시 주의사항, 검증 정보 순서로 씁니다. 문서에서 설명하는 정책의 구현 파일과 관련 기능을 상대 링크로 연결합니다. 기획 단계의 내용은 상태와 출처를 함께 남깁니다.
3. 작업이 끝나면 diff에서 영향을 받은 정책이나 계약을 확인해 관련 문서를 갱신합니다. 새 문서는 이 목차에도 연결합니다. 확인한 기준 커밋, 날짜, 코드와 테스트의 검증 범위를 남깁니다.

저장소 작업 규칙은 [AGENTS.md](../AGENTS.md)에서 관리합니다.
