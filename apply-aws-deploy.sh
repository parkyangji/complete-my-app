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
#  * 코드를 갱신한 뒤 최신 스크립트로 의존성 설치와 캐시 갱신을 수행합니다.
#  */
main() {
    local project_dir composer_path worktree_status step='사전 확인'
    local php_bin="${PHP_BIN:-php8.4}" composer_bin="${COMPOSER_BIN:-composer}"

    if [[ $# -gt 1 || ( $# -eq 1 && "$1" != '--after-pull' ) ]]; then
        printf '사용법: bash apply-aws-deploy.sh\n특별 작업은 PR의 운영 반영 사항을 따릅니다.\n' >&2
        exit 1
    fi

    project_dir="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
    cd "$project_dir"
    trap 'on_failure "$?"' ERR

    if [[ $# -eq 0 ]]; then
        step='코드 갱신'
        worktree_status="$(git status --porcelain --untracked-files=normal)"
        if [[ -n "$worktree_status" ]]; then
            printf '서버의 미커밋 변경을 먼저 확인하세요. 코드 갱신을 중단합니다.\n' >&2
            exit 1
        fi
        printf '\n%s\n' "$step"
        git pull --ff-only
        # pull로 스크립트도 바뀔 수 있으므로 새 파일을 읽어 후속 작업을 실행합니다.
        exec bash "$project_dir/apply-aws-deploy.sh" --after-pull
    fi

    cd "$project_dir/backend"
    step='사전 확인'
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
