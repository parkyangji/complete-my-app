# 하루 마감과 기록일

## 목적

홈·목표 기록·위젯에서 같은 하루를 보여주고, 예정 시각에 그 하루의 기록을 마감합니다.

## 정책

- 기준 시간대는 `Asia/Seoul`이고 기본 마감 시각은 자정입니다. 앱의 마감 설정 화면은 자정과 오전 1·2·3시를 제공합니다. 기존 기록이 없으면 현재 시각이 마감 시각보다 이른 경우 전날, 같은 시각이거나 지난 경우 당일이 현재 기록일입니다.
- 마감 전에 시작한 기록은 `scheduled_day_ends_at`을 사용합니다. 마감 설정을 바꾸거나 목표를 모두 달성해도 저장된 시각까지 같은 기록일입니다. 새 마감 설정으로 이미 끝난 기록일이 다시 열리는 것도 방지합니다.
- 목표가 한 개 이상 있고 모두 완료하면 즉시 `closed` 및 성공 상태로 바뀝니다. 미완료 `active` 기록은 예정 시각이 되면 목표 체크가 거절되고, 마감 명령이 실행될 때 `closed`로 정리됩니다. 현재 스케줄러는 매일 00·01·02·03시 정각에 실행되도록 등록돼 있습니다.
- 기록 달력은 요청한 `record_date`를 기준으로 상세를 조회합니다. 월간 성공 표시는 성공한 `closed` 기록을 사용하며, 연속 성공 집계는 기준일 바로 전날부터 날짜가 이어지는 성공 기록을 셉니다.

## 관련 데이터

| 값 | 의미 |
| --- | --- |
| `users.day_ends_at` | 사용자 마감 시각 설정 |
| `daily_records.record_date` | 달력과 집계에 사용하는 기록일 |
| `daily_records.scheduled_day_ends_at` | 기록에 저장된 마감 예정 시각 |
| `daily_records.ended_at` | 성공·리셋·마감 처리 시각. 마감 명령의 `--use-scheduled-ended-at` 옵션은 예정 시각을 기록합니다. |

## 수정 시 주의사항

- 마감 정책을 바꾸면 현재 기록일 계산, 체크 허용 시각, 스케줄러, 앱의 마감 시각 기준 갱신을 함께 확인합니다. 마감 정각 전후, 기록 없는 날, 마감 설정 변경 직후를 각각 재현합니다. [홈 갱신 훅](../../frontend/src/hooks/useDailyGoalsExpiry.ts) · [홈 화면 위젯](home-widget.md)
- 과거 기록의 기준 목표와 성공 집계가 정확한지 확인합니다. [컨디션과 일일 목표](daily-goals.md)

## 검증 정보

2026-12-22 · 기준 커밋 `d4be179175a2fcbc44b6c62e701745a374179a3e` · 시간대 설정, 마감 화면, 기록 계산, 마감 명령과 경계 테스트를 확인했습니다. [시간대](../../backend/config/app.php) · [설정 화면](../../frontend/src/pages/DeadlineSetting.tsx) · [기록 매니저](../../backend/app/Services/DailyRecordManager.php) · [마감 명령](../../backend/app/Console/Commands/CloseExpiredDailyRecords.php) · [스케줄러](../../backend/routes/console.php) · [마감 경계 테스트](../../backend/tests/Feature/DailyRecordCutoffTest.php) · [기록 테스트](../../backend/tests/Feature/DailyRecordGoalTest.php)
