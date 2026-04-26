#!/bin/bash

echo "🚀 Dev Environment Starting..."

# 현재 스크립트 위치 기준으로 루트 고정
ROOT_DIR="$(cd "$(dirname "$0")" && pwd)"
DOCKER_COMPOSE_PROJECT_NAME="complete-my-app"

#################################
# 1. Docker (MariaDB / Redis)
#################################
if ! docker info >/dev/null 2>&1; then
  echo "🐳 Docker Desktop이 실행 중이 아닙니다. 실행합니다..."
  open -a Docker
  echo "⏳ Docker daemon 대기 중..."
  until docker info >/dev/null 2>&1; do
    sleep 2
  done
fi

echo "🐳 Starting Docker containers..."
docker compose \
  --project-name "$DOCKER_COMPOSE_PROJECT_NAME" \
  --file "$ROOT_DIR/docker-compose.yml" \
  --project-directory "$ROOT_DIR" \
  up -d

#################################
# 2. Backend (Laravel)
#################################
echo "🧩 Starting Backend (Laravel)..."
cd "$ROOT_DIR/backend" || exit
php artisan serve &
BACKEND_PID=$!

#################################
# 3. Frontend (React)
#################################
echo "🎨 Starting Frontend (Vite)..."
cd "$ROOT_DIR/frontend" || exit
npm run dev &
FRONTEND_PID=$!

#################################
# 4. 종료 처리
#################################
echo ""
echo "✅ All services are running!"
echo "Press Ctrl+C to stop all services."

trap "echo '🛑 Shutting down...'; kill $FRONTEND_PID $BACKEND_PID; exit 0" SIGINT

wait
