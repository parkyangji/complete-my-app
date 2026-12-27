# 운영 배포 가이드

**상태 · 로컬 검증 완료, 운영 실행 검증 전.** 운영에서 코드를 갱신한 뒤 [apply-aws-deploy.sh](../../apply-aws-deploy.sh)를 실행한다. 특별 작업은 PR의 **운영 반영 사항**에 안내한다. GitHub Actions는 추후 적용한다.

## 기본 배포 절차

1. PR의 운영 반영 사항을 읽고 **pull 전 작업**이 있으면 먼저 수행한다.
2. 운영 저장소 `/var/www/complete-my-app`에서 `bash pull-aws-deploy.sh`로 코드를 갱신한다. 갱신에 실패하면 중단한다. 새 파일을 처음 받는 경우에는 기존 `~/deploy/update-project.sh`로 한 번 갱신한다.
3. PR에 **기본 배포 전 작업**이 있으면 수행한다. 새 환경 변수는 이때 운영 `backend/.env`에 입력한다.
4. 저장소 루트에서 기본 배포 스크립트를 실행한다.

   ```bash
   cd /var/www/complete-my-app
   bash apply-aws-deploy.sh
   ```

5. 정상 종료하면 PR의 **기본 배포 후 작업**을 수행하고 운영 응답·로그인·목표 조회·변경 기능을 확인한다.

특별 작업이 없는 배포는 두 스크립트를 순서대로 실행할 수 있다. pull 성공 시에만 기본 배포가 이어진다.

```bash
cd /var/www/complete-my-app
bash pull-aws-deploy.sh && bash apply-aws-deploy.sh
```

### 코드 갱신 스크립트

[pull-aws-deploy.sh](../../pull-aws-deploy.sh)는 운영 `~/deploy/update-project.sh`의 내용을 수정 없이 복사한 파일이다. `ubuntu` 계정, 프로젝트 경로·SSH 원격 URL·배포 키, `main` 브랜치, 로컬 추적 파일 변경과 진행 중인 merge·rebase를 확인한다. 기본 실행에서는 잠금을 획득하고 원격 `main`을 fetch한 뒤 fast-forward 방식으로 갱신한다. 의존성·DB·캐시는 변경하지 않는다.

`bash pull-aws-deploy.sh --check`는 로컬 사전 조건만 확인하며 원격 다운로드나 코드 갱신을 하지 않는다. 원본을 그대로 유지했으므로 잘못된 인자의 사용법 안내에는 기존 이름 `update-project.sh`가 표시되고, 잠금 파일은 `/home/ubuntu/deploy/.update-project.lock`을 사용한다. 이 디렉터리와 배포 키·기존 SSH 호스트 키 설정이 필요하다. 비밀키 자체는 저장소에 포함하지 않는다. 개발 환경에서 실행하는 스크립트가 아니다.

### 코드 갱신 후 기본 반영

옵션을 붙이지 않고 실행하면 아래 세 작업을 실제로 수행한다. 변경 파일 분석이나 계획 출력 모드는 없다.

| 순서 | 작업 | 명령 |
| --- | --- | --- |
| 1 | 잠금 파일 기준 운영 의존성 설치 | `composer install --no-dev --prefer-dist --optimize-autoloader --no-interaction` |
| 2 | 설정 캐시 갱신 | `php8.4 artisan config:cache` |
| 3 | 라우트 캐시 갱신 | `php8.4 artisan route:cache` |

현재 백엔드는 `resources/views`가 없는 API 서버이므로 `view:cache`를 실행하지 않는다. 해당 폴더가 없다는 오류는 뷰 캐시 단계의 실패이며 서버 종료를 뜻하지 않는다. SSH도 끊겼다면 다시 접속해 웹서버·PHP-FPM 상태와 로그를 별도로 확인한다.

스크립트는 자신의 경로를 기준으로 `backend`로 이동한다. `PHP_BIN`의 기본값은 `php8.4`이며 Composer도 같은 PHP로 실행한다. 다른 경로가 필요하면 `PHP_BIN`과 `COMPOSER_BIN`을 지정한다. `COMPOSER_BIN`은 PHP로 실행 가능한 Composer 파일 또는 PHAR여야 한다.

운영 `.env`, `composer.lock`, 기존 `vendor/autoload.php`, 쓰기 가능한 캐시·저장 디렉터리가 필요하다. 기존 Laravel 설정 기준 `APP_ENV=production`인지 확인한 후 실행한다. 운영의 `APP_DEBUG=false`와 파일 권한도 확인한다. 최초 설치나 부팅 불가능한 의존성 복구는 별도 절차로 진행한다. 스크립트 전체를 `sudo`로 실행하지 않는다.

스크립트는 매 배포마다 수정하지 않는다. 일반 코드·설정·의존성 변경은 위 절차를 반복하고, 기본 배포 방식 자체가 달라질 때 스크립트를 수정한다. 배포 중에는 다른 세션에서 pull하거나 같은 스크립트를 동시에 실행하지 않는다.

## 특별 작업은 PR에 안내

PR 작성자는 코드 변경에 따른 배포 영향을 확인하고 **작업 시점·실행 위치·명령·완료 확인 방법**을 안내한다. 특별 작업이 없으면 없다고 명시한다. 여러 PR을 한 번에 배포한다면 포함된 모든 PR의 안내를 확인한다.

| 변경 내용 | PR에서 안내할 사항 |
| --- | --- |
| 새 환경 변수·DB 접속 정보 | 기본 배포 전 `.env`에 추가할 변수와 준비 순서. 실제 비밀값은 PR에 쓰지 않는다. |
| DB 구조·데이터 변경 | 백업·복구 방법, 점검 필요 여부, 마이그레이션 실행 시점과 확인 방법 |
| 슬랙 감시·큐 등 상시 실행 코드 | 실제 운영 중인 서비스의 재시작 명령과 상태 확인 |
| PHP 코드·설정·확장 | 운영 OPcache 정책과 실제 PHP-FPM 서비스에 맞는 reload·restart 필요 여부 |
| 스케줄 변경 | cron 또는 상시 스케줄러 실행 방식에 따른 확인·재시작 |
| Nginx 설정 | 설정 검사 성공 후 reload하는 순서 |
| 웹 화면·`VITE_*`·공용 약관 문서 | 프런트엔드 빌드와 실제 제공 위치 배포 |
| iOS·Android 내부 코드 | 앱 빌드·배포 필요 여부 |

스크립트는 pull, DB 백업·마이그레이션, 점검 모드 전환·해제, 서비스 재시작, 웹·앱 빌드, 운영 응답 확인을 수행하지 않는다. 필요한 작업은 기본 배포와의 선후 관계까지 PR에 적는다. 코드와 DB가 호환되지 않아 pull 전부터 점검이 필요하면 그 절차도 포함한다. 점검 모드가 큐·스케줄러를 모두 중지하는 것은 아니므로 충돌할 작업의 중지·재개도 안내한다.

### PR 운영 반영 사항 작성 예시

```text
운영 반영 사항
- pull 전: 없음
- 기본 배포 전: 운영 backend/.env에 새 환경 변수 입력 (해당 시)
- 기본 배포: 저장소 루트에서 bash apply-aws-deploy.sh
- 기본 배포 후: 실제 필요한 추가 명령과 실행 위치 기재, 없으면 없음
- 완료 확인: /up, 로그인, 목표 조회, 변경 기능 확인
```

DB 변경이 있으면 위 예시의 해당 시점에 `backend`에서 실행할 `php8.4 artisan migrate --force`와 `php8.4 artisan migrate:status`, 백업·점검·복구 절차를 구체적으로 안내한다. 이미 적용된 마이그레이션 파일을 수정하지 않고 새 파일로 변경 이력을 관리한다. DB 상태에 따라 기본 배포 전후 어느 시점에 실행할지 달라질 수 있으므로 일률적으로 명령을 덧붙이지 않는다.

슬랙 감시를 운영한다면 코드·설정 갱신 후 `sudo systemctl restart nginx-slack-alerts.service`와 상태 확인이 필요하다. 최초 설치와 로그 확인은 [슬랙 운영 문서](slack-error-alerts.md)를 참고한다. 현재 저장소 문서에는 운영 설치·실제 수신이 미확인으로 기록돼 있으므로 설치를 가정하지 않는다. PHP-FPM 서비스명·큐·스케줄러 실행 방식·웹 결과물 배포 위치 역시 운영에서 확인한다.

## 실패와 완료 확인

명령이 실패하면 실패 단계를 출력하고 후속 명령을 중단한다. 코드·DB·점검 상태를 자동 복구하지 않는다. 오류 원인과 적용 상태를 확인한 뒤 재실행 또는 복구한다. 미리 점검 모드를 켰다면 문제 해결·기능 확인 후 PR 절차에 따라 해제한다.

정상 종료는 의존성 설치와 캐시 갱신이 끝났다는 뜻이다. 운영 API의 `/up` 응답, 로그인·목표 조회, 변경 기능과 관련 서비스 상태·로그를 별도로 확인한다. `/up` 성공만으로 DB와 주요 기능 전체의 성공이 보장되지는 않는다.

일반 배포에서는 `migrate:fresh`, `migrate:refresh`, `migrate:reset`, `key:generate`, `composer setup`을 실행하지 않는다. 전체 애플리케이션 캐시를 지우는 `cache:clear`, `optimize:clear`도 기본 절차에 넣지 않는다. 운영 `.env`를 예시 파일로 덮어쓰지 않는다.

## 추후 작업: GitHub Actions 적용

- [ ] PR 생성·수정 시 백엔드 테스트와 프런트엔드 lint·빌드를 자동 실행한다.
- [ ] 테스트용 DB를 사용하고 운영 DB와 분리한다.
- [ ] 필요할 때 수동 배포 버튼으로 운영 코드 갱신과 기본 배포 스크립트를 실행하도록 연결한다. 서버 인증·권한·동시 실행 제한과 특별 작업 처리 절차를 먼저 정한다.

현재는 GitHub Actions 설정이나 자동 배포를 추가하지 않는다. 운영 코드 갱신은 사용자가 수행한다.

## 검증 정보와 출처

2026-12-27 · 기준 커밋 `788a647`과 로컬 작업 트리의 [Composer 설정](../../backend/composer.json), [슬랙 서비스 예시](../../docs/nginx-slack-alerts.service), [스케줄](../../backend/routes/console.php), 기존 운영 문서를 대조했다. 운영 경로·PHP 명령은 [기존 배포 기록](slack-error-alerts.md#실행과-배포)을 따른다. 사용자가 기본 절차만 스크립트로 묶고 특별 작업은 PR에 안내하도록 요청했다.

`bash -n apply-aws-deploy.sh`와 23개 로컬 검사를 통과했다. 격리된 임시 프로젝트·모의 명령으로 고정 실행 순서, 다른 작업 경로에서 실행, 이전 옵션 거부, 운영 외 환경 차단, 단계별 실패 중단, 필수 파일 누락, PHP·Composer 경로 지정을 확인했다. 내장 PHP 문법·모의 애플리케이션의 환경 검사·위키 상대 링크도 확인했다. 이전 다중 옵션 버전의 검증 기록은 이 버전에 적용하지 않는다.

운영 SSH·Composer 다운로드·실제 Laravel 부팅과 캐시 갱신·서비스·DB·외부 API는 이 작업에서 실행 검증하지 않았다.

2026-12-27 · Chrome의 운영 Lightsail 터미널에서 `~/deploy/update-project.sh`를 읽고 `pull-aws-deploy.sh`로 추가했다. 원본과 새 파일의 SHA-256 `cfe778597828189d3a8e151404a79c5d8eb5b072f386ed300cdec58a6533a24f`가 일치하고 `bash -n pull-aws-deploy.sh`를 통과했다. 운영 원본 변경이나 스크립트 실행·pull은 수행하지 않았다.

관련 근거: [Laravel 배포](https://laravel.com/php/docs/12.x/deployment) · [마이그레이션](https://laravel.com/php/docs/12.x/migrations).

2026-12-27 · 운영에서 `resources/views` 부재 오류가 보고되어 기본 절차에서 `view:cache`를 제거했다. API 백엔드의 실제 리소스 구성을 확인했고, Bash 문법·diff 공백 검사와 뷰 폴더 없는 임시 프로젝트의 정상 실행·각 단계 실패 중단 4개 모의 검사를 통과했다. 운영 프로세스나 SSH 상태는 이 검증으로 확인하지 않았다.
