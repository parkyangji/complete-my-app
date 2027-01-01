#!/usr/bin/env bash
set -euo pipefail

echo "🚀 Android 개발용 웹 빌드·동기화 (JS 로그 유지)..."

ROOT_DIR="$(cd "$(dirname "$0")" && pwd)"

cd "$ROOT_DIR/frontend"
KEEP_CONSOLE_LOGS=true npm run build -- --mode android
KEEP_CONSOLE_LOGS=true npx cap sync android

# 다음 작업: Android Studio에서 frontend/android 프로젝트를 엽니다.
# Build Variants에서 app 모듈을 debug로 선택합니다. 개발용 키는 도구가 자동 관리합니다.
# 연결된 기기 또는 에뮬레이터를 선택하고 빌드·실행합니다.
echo "🚀 동기화 완료. Android Studio Debug 설정 후 실행 필요."
