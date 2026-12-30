# 운영 API 오류 슬랙 알림

**상태** · 진행 중 (코드 구현 완료 · 운영 systemd 등록은 추후 진행)

서울 리전의 Lightsail `complete-my-app-api`에서 Nginx 접근 로그를 계속 읽고, HTTP `5xx`가 기록되면 Slack Incoming Webhook으로 비공개 `#운영` 채널에 알린다. 발송은 모든 오류를 합산해 최근 60초 동안 최대 5건으로 제한하고, 빈자리가 생기면 새 오류부터 자동 재개한다. [알림 채널 결정](codex://threads/01a292de-1802-7ac0-b484-27ea9fd5b192) · [운영 Lightsail 요금제](../architecture.md#운영-lightsail-요금제)

## 현재 진행 상황

| 항목 | 상태와 확인 근거 |
| --- | --- |
| 운영 요금제와 전송량 | AWS 콘솔에서 Small 번들, 월 최대 USD 12, 3TB 한도를 확인했다. 조회 시각과 당시 사용량은 시스템 구조 문서에 기록했다. |
| Nginx 로그와 회전 | 운영 SSH에서 접근·오류 로그 경로와 매일 회전, 이전 파일 최대 14개 보관, 압축 및 타이머 실행 성공을 확인했다. |
| Laravel 로그 보관 | 사용자가 운영에서 `daily`·14일 보관 설정과 적용 확인을 완료했다. |
| 슬랙 웹훅 | `complete-my-app-noti`에서 비공개 `#운영` 채널의 웹훅을 발급했다. 채널 알림은 모든 새 포스트로 선택돼 있다. |
| 환경 변수 예시 | `backend/.env.example`에 빈 `LOG_SLACK_WEBHOOK_URL`과 설명을 추가했다. |
| 감시 코드와 로컬 검증 | Artisan 명령, 감시 서비스, 24개 알림 테스트와 systemd 예시를 추가했다. 로그 회전의 지연 기록과 다중 파일 복원을 포함해 백엔드 전체 102개 테스트가 통과했다. |
| 운영 연결과 서비스 설치 | 실제 수신 확인은 남아 있다. 운영 systemd 감시 서비스 설치·활성화는 사용자 결정으로 추후 진행한다. |
| PR | 사용자 요청에 따라 현재 변경 전체를 커밋·푸시하고 PR로 검토한다. 운영 적용은 별도 단계다. |

## 확정된 발송 정책

- 응답 상태 `500`~`599`가 기록되면 발송을 시도한다. 오류 경로나 종류가 달라도 같은 발송 한도를 공유한다.
- 발송 직전의 최근 60초를 기준으로 판단한다. 정각 분 단위로 카운터를 초기화하지 않는다. 60초가 지난 발송 기록은 한도에서 제외한다.
- 최근 60초에 이미 5건을 시도했다면 해당 오류의 발송을 생략하고 건수만 로컬 상태에 기록한다. 생략한 오류의 원문은 기존 Nginx 로그에 남는다.
- 제한 중에도 로그 읽기는 계속한다. 한도에 여유가 생긴 뒤 도착한 새 오류부터 발송한다. 생략된 오류를 나중에 몰아서 보내거나 별도 중지·재개 알림을 보내는 동작은 포함하지 않는다.
- 예를 들어 10:00:00~10:00:04에 5건을 보냈다면 이후 오류는 생략한다. 10:01:00에 첫 발송 기록이 만료되면 새 오류 1건을 보낼 수 있다.

## 구현 시 적용할 세부 기준

- 서버가 시도하는 웹훅 요청 자체를 최대 5건으로 제한하며 실패한 요청도 한도에 포함한다. 시도 시각은 요청 전에 보관한다.
- Slack의 초당 발송 제한도 지키도록 요청 간 최소 1초를 둔다. 대기 메시지는 남은 발송 한도 안에서만 예약하고 한도 판단에 미발송 예약도 포함한다. 대기 메시지는 최대 5건으로 제한하며, 초과한 오류는 로컬 생략 건수에 반영한다. 발송 직전에도 60초 한도를 다시 확인한다. [Slack 발송 제한](https://docs.slack.dev/apis/web-api/rate-limits/)
- 웹훅 응답은 연결·응답 제한 시간을 두고 처리한다. `429`는 `Retry-After` 동안 대기하며, 잘못된 URL이나 권한 오류는 로컬에 원인을 남긴다. 타임아웃처럼 Slack 수신 여부가 불명확한 요청은 같은 오류를 자동 재발송하지 않는다. [Slack 웹훅 응답](https://docs.slack.dev/messaging/sending-messages-using-incoming-webhooks/#handling-errors)
- 초기 설치 시 현재 로그 끝부터 시작한다. 이후에는 현재 파일과 압축 전 회전 파일 각각의 식별자·처리 위치·미완성 줄 상태, 공통 발송 시각과 생략 건수를 로컬 상태 파일에 보관한다. 새 파일이 생겨도 기존 파일을 닫지 않고 함께 읽는다. 상태 파일 갱신은 원자적으로 처리하고 단일 실행 잠금으로 중복 프로세스를 차단한다.
- 슬랙 메시지는 인스턴스 이름, 발생 시각, 상태 코드와 쿼리 문자열을 제외한 요청 경로로 구성한다. 상세 원인은 기존 서버 로그에서 확인한다.
- 상태 파일의 처리 위치와 발송 예약을 저장한 뒤 요청한다. 재시작으로 최근 60초 한도가 초기화되지 않게 한다. 예약 저장 직후 프로세스가 종료되면 해당 오류의 알림이 생략될 수 있으므로 실제 로그는 서버에서 확인한다.

## 구현 순서와 변경 대상

1. **운영 연결 준비.** 기존 `complete-my-app-noti`의 `#운영` 웹훅을 운영 `backend/.env`의 `LOG_SLACK_WEBHOOK_URL`에 보관했는지 확인한다. 설정 캐시 반영 후 테스트 문구 한 건으로 채널 수신을 확인한다. URL은 저장소와 위키에 기록하지 않는다. [기존 웹훅 설정](../../backend/config/logging.php)
2. **로그 감시 구현.** `alerts:watch-nginx` 명령과 `NginxErrorAlertService`를 추가했다. 운영 `/var/log/nginx/access.log`와 감시 중 회전된 파일에 추가되는 완성된 줄을 Nginx 기본 combined 형식으로 해석한다. 모든 파일이 한 번의 반복에서 약 1MiB의 읽기 예산을 공유하며 마지막 줄까지는 읽는다. 100ms 간격으로 반복하고, HTTP 요청은 연결 3초·전체 5초 제한을 둔다. [감시 명령](../../backend/app/Console/Commands/WatchNginxErrors.php) · [감시 서비스](../../backend/app/Services/NginxErrorAlertService.php)
3. **발송 제한과 상태 보관 구현.** 최근 60초당 5건, Slack 초당 제한, 제한 중 로그 처리, 원자적 상태 저장과 중복 실행 방지를 연결한다. 기존 Laravel HTTP 클라이언트와 설정을 활용한다. 일별 로그 보관과 Nginx 오류 감시는 각자의 로그를 사용한다.
4. **운영 실행 구성.** `www-data` 계정으로 실행하는 systemd 서비스 예시를 추가했다. 이 서비스에 `adm` 보조 그룹을 지정해 운영 Nginx 로그의 그룹 읽기 권한을 사용한다. 상태 파일은 `/var/lib/complete-my-app-alerts/state.json`에 저장하고 디렉터리 권한은 `0700`으로 설정한다. 비정상 종료 시 5초 뒤 재시작한다. [서비스 예시](../../docs/nginx-slack-alerts.service) · [systemd 서비스](https://www.freedesktop.org/software/systemd/man/latest/systemd.service.html)
5. **검증 후 적용.** 격리된 로그와 모의 HTTP 응답으로 아래 기준을 검증한 뒤 운영의 실제 로그 감시를 켠다. 적용한 서비스명, 상태 파일 경로, 실행 계정과 검증 결과를 기록한다.

웹훅 요청은 기존 Lightsail의 월 3TB 전송 제공량에 합산된다. [데이터 전송 과금 기준](https://docs.aws.amazon.com/lightsail/latest/userguide/amazon-lightsail-faq-data-transfer-allowance.html)

## 코드와 설정의 연결

`php artisan alerts:watch-nginx`를 실행하면 Laravel이 `WatchNginxErrors::handle()`을 호출한다. 명령은 `start()`로 파일과 상태를 준비하고, `poll()`을 반복 호출하며, 종료 신호를 받으면 `stop()`으로 반복을 끝내고 `close()`로 파일과 잠금을 정리한다. 웹훅 HTTP POST는 감시 서비스의 `send()`가 담당한다. [감시 명령](../../backend/app/Console/Commands/WatchNginxErrors.php) · [감시 서비스](../../backend/app/Services/NginxErrorAlertService.php)

| 설정 | 용도 |
| --- | --- |
| `LOG_SLACK_WEBHOOK_URL` | 운영 `.env`에 보관하는 발송 주소. Laravel의 `logging.channels.slack.url`을 통해 읽는다. |
| `--log` | 감시할 접근 로그. 기본값은 `/var/log/nginx/access.log`다. |
| `--state` | 현재·회전 파일별 처리 위치와 공통 최근 발송 시각·발송 대기·생략 건수를 보관하는 로컬 JSON 파일이다. |
| `--instance` | 메시지에 표시할 이름. 기본값은 `complete-my-app-api`다. |

예시 파일의 변수는 빈 값으로 제공하며 운영 웹훅 URL은 서버에 직접 입력한다. `.env` 변경 뒤에는 설정 캐시를 갱신한다. 감시기의 입력은 HTTP 응답이 기록된 Nginx 접근 로그이며, 상세 원인은 Laravel과 Nginx 오류 로그에서 확인한다. [환경 변수 예시](../../backend/.env.example) · [Laravel 로그 설정](../../backend/config/logging.php)

## 실행과 배포

아래 systemd 설치·활성화는 현재 보류한 추후 작업이다. 재개할 때 실행 계정·권한과 설정 반영을 확인한 뒤 진행한다. [운영 서비스 등록 작업](deployment.md#추후-작업-운영-서비스-등록)

개발 환경의 `backend` 디렉터리에서 아래 명령으로 옵션을 확인한다. 실제 감시에는 유효한 `LOG_SLACK_WEBHOOK_URL` 설정이 필요하다. `--state`를 생략하면 `storage/app/private/nginx-alerts/state.json`을 사용한다. 로그·상태 경로는 절대 경로로 지정한다.

```bash
php artisan alerts:watch-nginx --help
```

검증한 코드를 운영에 배포한 뒤 `backend/.env`의 웹훅 URL과 `daily` 로그 설정을 확인하고 기존 배포 계정으로 `php8.4 artisan config:cache`를 실행한다. 운영 저장소 루트 `/var/www/complete-my-app`에서 서비스 예시를 설치한다.

```bash
sudo install -m 0644 docs/nginx-slack-alerts.service /etc/systemd/system/nginx-slack-alerts.service
sudo systemctl daemon-reload
sudo systemctl enable --now nginx-slack-alerts.service
sudo systemctl status nginx-slack-alerts.service --no-pager
sudo journalctl -u nginx-slack-alerts.service -n 50 --no-pager
```

서비스는 `.env`를 Laravel 설정을 통해 읽는다. 실행 계정이 설정 캐시를 읽고 애플리케이션의 로그·캐시 경로에 쓸 수 있어야 한다. `adm` 그룹은 다른 시스템 로그에도 읽기 권한을 줄 수 있으므로 서비스 예시의 그룹 권한을 운영 기준에 맞춰 검토한다. 코드나 설정 캐시를 갱신한 뒤에는 `sudo systemctl restart nginx-slack-alerts.service`로 새 내용을 반영한다. 감시 종료에는 `sudo systemctl stop nginx-slack-alerts.service`를 사용한다.

상태는 임시 파일을 같은 디렉터리에 작성한 뒤 원자적으로 교체한다. 로그 회전 중 파일이 잠시 없어지면 현재 핸들을 유지한다. 상태 형식 v2는 여러 파일의 위치를 보관하며 기존 v1 상태는 읽은 위치와 발송 이력을 유지해 변환한다. v2 상태를 만든 뒤 이전 코드로 되돌릴 때는 v1 호환 상태가 별도로 필요하다.

회전 파일은 EOF나 짧은 대기 시간만으로 닫지 않는다. 압축·삭제로 원본 파일의 링크 수가 0이 되고 열린 파일의 남은 기록을 모두 읽으면 핸들과 상태를 정리한다. 따라서 보장 범위는 로그 보관 정책 안의 압축 전 파일이며, 원본 삭제 이후의 추가 기록까지 보장하지 않는다. 회전 파일은 최대 16개까지 유지하고 이를 넘으면 임의로 파일을 버리지 않고 보관 설정 오류를 반환한다. 재시작할 때 저장된 파일이 이미 압축·삭제돼 처리 위치를 복원할 수 없으면 오류를 반환하므로 보관된 로그와 상태를 확인한다. 잘못된 형식이나 64KiB를 넘는 로그 줄도 명시적으로 오류 처리한다.

## 운영 로그 보관

- **Nginx 접근·오류 로그**는 운영에서 `logrotate`로 매일 회전하고 이전 파일 최대 14개를 보관하는 설정을 확인했다. `compress`와 `delaycompress`가 적용돼 있고 타이머가 활성 상태이며 최근 실행도 성공했다. 감시기는 새 파일과 압축 전 회전 파일을 함께 읽어 Nginx가 기존 파일에 늦게 기록하는 오류도 수집한다. 압축으로 원본이 제거되면 열린 파일의 남은 기록을 읽은 뒤 정리한다. [Ubuntu logrotate 매뉴얼](https://manpages.ubuntu.com/manpages/noble/man8/logrotate.8.html)
- **Laravel 로그**는 사용자가 운영에서 `daily`와 14일 보관 설정 및 적용 확인을 완료했다고 보고했다. 기존 `laravel.log`는 일별 보관 규칙의 적용 대상과 별도로 정리 여부를 확인한다. [프로젝트 로그 설정](../../backend/config/logging.php)

## 완료 기준

- 서로 다른 경로와 상태 코드의 `5xx`를 합산해 첫 5건까지 전송하고, 같은 최근 60초 안의 6번째 요청은 발생하지 않는다. `2xx`·`4xx`는 발송 대상에서 제외된다.
- 59초 시점에는 한도가 유지되고 60초 경계에서 만료된 시각만 제외된다. 그 뒤 새 오류가 발생하면 자동으로 발송된다.
- 제한 중 생략한 오류가 다시 전송되지 않고 로컬 건수에 반영된다. 짧은 대기열과 발송 간격도 설정 범위 안에서 유지된다.
- 재시작, 연속 로그 회전, 부분 기록과 중복 실행을 검증한다. 새 파일이 생긴 뒤 기존 파일에 늦게 기록된 오류도 수집하고, 여러 파일의 위치와 공통 발송 한도를 복원한다. 보관이 끝난 파일의 남은 기록 처리, 회전 파일 수 상한과 이전 상태 형식 변환도 검증한다.
- 웹훅 `429`, 영구 오류와 타임아웃을 모의 응답으로 검증한다. 실패 요청도 발송 한도에 포함되고 웹훅 URL이 로그에 노출되지 않는다.
- 운영 테스트 메시지 수신과 서비스 실행 상태를 확인하고, 로그 보관 및 검증 날짜와 결과를 기록한다.

서버가 응답하지 않는 장애를 감지하려면 외부에서 `/up`을 호출하는 가용성 점검이 필요하다. [Laravel 상태 확인 경로](../../backend/bootstrap/app.php)

## 검증 기록과 결정 출처

2026-12-23 · 기준 커밋 `c373467`에서 작업 · 이 대화에서 사용자가 실시간 감지와 최근 60초당 최대 5건 발송, 자동 재개를 확정했다. 명령·서비스·서비스 설치 예시를 구현했다. `php artisan test --compact`에서 백엔드 전체 94개 테스트(540개 검증)가 통과했고, 새 PHP 파일 3개의 문법 검사와 Pint 검사가 통과했다. 임시 정상 접근 로그로 실제 Artisan 명령을 실행해 위치 저장과 SIGTERM 정상 종료도 확인했다. [알림 테스트](../../backend/tests/Feature/NginxErrorAlertTest.php)

검증에는 임시 로그와 모의 HTTP 응답을 사용했다. 운영 서비스 설치와 실제 Slack·휴대폰 수신 확인은 운영 적용 단계에 남아 있다. 이후 사용자 요청에 따라 PR 대기를 해제하고 현재 변경 전체를 검토 대상으로 포함한다.

2026-12-23 · 운영 SSH에서 Nginx 로그 경로, `/etc/logrotate.d/nginx`, 회전 상태 파일과 타이머 실행 성공을 읽기 전용으로 확인했다. Laravel의 `daily`·14일 설정 완료와 적용 확인은 사용자가 보고했다.

2026-12-23 · 슬랙 앱 `complete-my-app-noti`에서 Incoming Webhooks 활성화와 비공개 `#운영` 채널의 웹훅 발급을 확인했다. 채널 알림은 **모든 새 포스트**로 선택돼 있다. 당시 사용자 알림은 스누즈 상태였으며, 이후 해제 여부와 운영 서버 테스트 발송은 확인이 필요하다.

2026-12-24 · 기준 커밋 `c373467`의 작업 트리 · 환경 변수 예시, 명령·서비스와 systemd 예시를 대조해 진행 상황을 갱신했다. 이번 갱신 중 실행한 `php artisan test --compact`는 94개 테스트(540개 검증)가 통과했다. 운영 연결과 실제 수신 확인은 대기 중이다.

2026-12-27 · 기준 커밋 `788a647`의 [PR #15 리뷰](https://github.com/parkyangji/complete-my-app/pull/15#discussion_r5064945271)에 따라 로그 회전 중 이전 파일을 즉시 닫는 문제를 수정했다. 같은 지연 기록 테스트가 수정 전에는 두 건 중 한 건만 수집해 실패했고, 수정 후에는 모두 수집했다. 재시작·연속 회전·미완성 줄·공통 발송 한도·삭제 파일 정리·파일 수 상한·v1 상태 변환을 포함한 알림 테스트는 24개이며, 백엔드 전체 102개 테스트(569개 검증)와 변경 PHP 파일 2개의 Pint 검사가 통과했다. 운영 서버는 변경하지 않았다.
