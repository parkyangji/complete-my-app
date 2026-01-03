#!/bin/bash

echo "🛑 Cafe Diary Dev Environment Stopping..."

ROOT_DIR="$(cd "$(dirname "$0")" && pwd)"

#################################
# 1. Docker 컨테이너 종료 (DB 유지)
#################################
echo "🐳 Stopping Docker containers (DB will be kept)..."
docker compose stop

#################################
# 2. 로컬 서버 종료 안내
#################################
echo ""
echo "✅ Containers stopped."
