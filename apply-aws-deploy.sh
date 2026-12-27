#!/usr/bin/env bash

set -Eeuo pipefail

# /**
#  * 기본 배포 도중 실패한 단계를 알리고 후속 명령을 중단합니다.
#  */
on_failure() {
    local status="$1"
    trap - ERR
    printf '\n기본 배포 실패: %s. 오류를 해결한 뒤 다시 실행하세요.\n' "$step" >&2
    exit "$status"
}

# /**
#  * 운영 의존성을 설치하고 설정·라우트·뷰 캐시를 순서대로 갱신합니다.
#  */
main() {
    local project_dir composer_path step='사전 확인'
    local php_bin="${PHP_BIN:-php8.4}" composer_bin="${COMPOSER_BIN:-composer}"

    if [[ $# -ne 0 ]]; then
        printf '사용법: bash apply-aws-deploy.sh\n특별 작업은 PR의 운영 반영 사항을 따릅니다.\n' >&2
        exit 1
    fi

    project_dir="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
    cd "$project_dir/backend"
    trap 'on_failure "$?"' ERR

    command -v "$php_bin" >/dev/null
    composer_path="$(command -v "$composer_bin")"
    if [[ ! -r .env || ! -f composer.lock || ! -f vendor/autoload.php ]]; then
        printf '운영 .env, composer.lock, 기존 의존성을 먼저 준비하세요.\n' >&2
        exit 1
    fi
    if [[ ! -w bootstrap/cache || ! -w storage/framework ]]; then
        printf '캐시·저장 디렉터리의 쓰기 권한을 확인하세요.\n' >&2
        exit 1
    fi

    "$php_bin" -r '
        require "vendor/autoload.php";
        $app = require "bootstrap/app.php";
        $app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();
        if (!$app->environment("production")) {
            fwrite(STDERR, "APP_ENV=production 환경에서만 실행할 수 있습니다.\n");
            exit(1);
        }
    '

    step='운영 의존성 설치'
    printf '\n1/4 %s\n' "$step"
    "$php_bin" "$composer_path" install --no-dev --prefer-dist --optimize-autoloader --no-interaction

    step='설정 캐시 갱신'
    printf '\n2/4 %s\n' "$step"
    "$php_bin" artisan config:cache

    step='라우트 캐시 갱신'
    printf '\n3/4 %s\n' "$step"
    "$php_bin" artisan route:cache

    step='뷰 캐시 갱신'
    printf '\n4/4 %s\n' "$step"
    "$php_bin" artisan view:cache

    printf '\n기본 배포 완료. PR의 추가 작업과 운영 기능 확인을 진행하세요.\n'
}

main "$@"
