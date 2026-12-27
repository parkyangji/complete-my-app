# 홈 화면 위젯

## 목적

기기의 홈 화면에서 현재 하루의 컨디션과 목표를 확인하고, 지원되는 환경에서 앱과 동일한 정책으로 기록합니다.

## 정책

- `GET /api/widget`는 서버가 결정한 기록일, 마감 예정 시각, 현재 기록, 목표 묶음과 완료 목록을 반환합니다. 성공한 기록도 마감 예정 시각까지 같은 하루에 표시됩니다.
- `POST /api/widget/condition`은 기록일과 목표 묶음 ID를 검사합니다. 이미 같은 컨디션으로 시작한 기록이면 현재 상태를 반환하고, 기존 기록의 컨디션을 바꾸려는 요청은 충돌로 처리합니다.
- `POST /api/widget/goal`은 기록일·기록 ID·목표 ID가 현재 상태와 맞는지 확인합니다. 이미 완료된 목표를 다시 제출하면 현재 상태를 반환합니다. 기록이나 목표가 바뀌어 예전 화면에서 보낸 요청은 `409`로 응답합니다.
- 프런트엔드는 Capacitor의 `DailyWidget` 플러그인으로 동기화와 삭제를 순서대로 전달합니다. iOS에 적용되며, Android에서는 해당 플러그인이 있는 경우에 사용합니다. iOS의 버전별 조작 방식은 기존 가이드에서 확인합니다. [iOS 위젯 가이드](../../docs/ios-daily-widget.md)

## 관련 데이터

- 위젯은 `record_date`, `deadline_at`, `record_id`, `goal_set_id`와 목표 ID를 서버에서 받습니다. 체크리스트는 기록에 연결된 목표 묶음과 완료 행에서 생성합니다. [컨디션과 일일 목표](daily-goals.md) · [하루 마감과 기록일](daily-closing.md)

## 수정 시 주의사항

- 마지막 목표 완료, 마감 전후, 목표 재설정 뒤 이전 화면의 체크, 로그아웃과 계정 전환을 확인합니다. Android·iOS 네이티브 폴더는 저장소에서 제외되어 있으므로 실제 기기 확인에는 해당 플랫폼의 로컬 프로젝트가 필요합니다. [프런트엔드 제외 규칙](../../frontend/.gitignore) · [iOS 실기기 확인 절차](../../docs/ios-daily-widget.md)

## 검증 정보

2026-12-22 · 기준 커밋 `d4be179175a2fcbc44b6c62e701745a374179a3e` · 서버 구현, 프런트엔드 브리지와 API 테스트를 확인했습니다. [위젯 컨트롤러](../../backend/app/Http/Controllers/WidgetController.php) · [위젯 서비스](../../backend/app/Services/WidgetService.php) · [프런트엔드 브리지](../../frontend/src/utils/widget/dailyWidget.ts) · [위젯 테스트](../../backend/tests/Feature/WidgetTest.php)

2026-12-24 · 기준 커밋 `c373467`의 작업 트리 · 사용자가 iOS·Android 위젯 구현 완료를 보고했습니다. 현재 변경 내역에서 앱 초기화, 모바일 토큰 저장, 위젯 동기화의 설명 주석을 확인했습니다. 네이티브 프로젝트는 저장소 밖에서 관리하므로 이번 위키 갱신에서 실기기 동작을 추가 검증하지 않았습니다.
