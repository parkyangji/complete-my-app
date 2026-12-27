#!/usr/bin/env bash
set -Eeuo pipefail
trap 'printf "ERROR: Update stopped at line %s. No reset or cleanup was performed.\n" "$LINENO" >&2' ERR

PROJECT_DIR=/var/www/complete-my-app
DEPLOY_KEY=/home/ubuntu/.ssh/complete-my-app-deploy
REPO_URL=git@github.com:parkyangji/complete-my-app.git
SSH_COMMAND="ssh -i $DEPLOY_KEY -o IdentitiesOnly=yes -o BatchMode=yes -o StrictHostKeyChecking=yes -o ConnectTimeout=15"

fail() { printf 'ERROR: %s\n' "$*" >&2; exit 1; }
MODE="${1:-}"
[[ $# -le 1 && ( -z "$MODE" || "$MODE" == --check ) ]] || fail 'Usage: update-project.sh [--check]'
[[ $(id -un) == ubuntu ]] || fail 'Run as ubuntu without sudo.'
[[ -d "$PROJECT_DIR/.git" ]] || fail "Repository not found: $PROJECT_DIR. Clone main first; this script never clones."
[[ -r "$DEPLOY_KEY" ]] || fail "Deploy key not found: $DEPLOY_KEY"
cd "$PROJECT_DIR"
[[ $(git rev-parse --show-toplevel) == "$PROJECT_DIR" ]] || fail 'Unexpected repository root.'
[[ $(git branch --show-current) == main ]] || fail 'Only main may be updated.'
[[ -z $(git status --porcelain --untracked-files=no) ]] || fail 'Tracked files have local changes. Review them before updating.'
[[ $(git remote get-url origin) == "$REPO_URL" ]] || fail 'Unexpected origin URL; expected the project SSH URL.'
[[ ! -e .git/MERGE_HEAD && ! -d .git/rebase-merge && ! -d .git/rebase-apply ]] || fail 'A merge or rebase is in progress.'
printf 'Project: %s\n' "$PROJECT_DIR"
git log -1 --format='Current: %h %s'
if [[ "$MODE" == --check ]]; then
  printf 'CHECK PASSED: no download or code update performed.\n'
  exit 0
fi
exec 9> /home/ubuntu/deploy/.update-project.lock
flock -n 9 || fail 'Another update is running.'
git -c core.sshCommand="$SSH_COMMAND" fetch origin main
git merge-base --is-ancestor HEAD FETCH_HEAD || fail 'Local main contains commits absent from remote main. Review manually.'
git -c core.sshCommand="$SSH_COMMAND" pull --ff-only --no-rebase origin main
git log -1 --format='Updated: %h %s'
printf 'DONE: source code updated. Dependencies, database and application caches were not changed.\n'
