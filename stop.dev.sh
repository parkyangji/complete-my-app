#!/bin/bash

echo "🛑 Cafe Diary Dev Environment Stopping..."

ROOT_DIR="$(cd "$(dirname "$0")" && pwd)"
DOCKER_COMPOSE_PROJECT_NAME="complete-my-app"

#################################
# 1. Docker 컨테이너 종료
#################################
echo "🐳 Stopping Docker containers..."
docker compose \
  --project-name "$DOCKER_COMPOSE_PROJECT_NAME" \
  --file "$ROOT_DIR/docker-compose.yml" \
  --project-directory "$ROOT_DIR" \
  stop

#################################
# 2. 로컬 서버 종료 안내
#################################
echo ""
echo "✅ Containers stopped."
