#!/usr/bin/env bash
set -euo pipefail

echo "🚀 iOS 개발용 웹 빌드·동기화 (JS 로그 유지)..."

ROOT_DIR="$(cd "$(dirname "$0")" && pwd)"

cd "$ROOT_DIR/frontend"
KEEP_CONSOLE_LOGS=true npm run build -- --mode ios
KEEP_CONSOLE_LOGS=true npx cap sync ios

# 다음 작업: Xcode에서 App 스킴의 Run > Build Configuration을 Debug로 설정합니다.
# App·DailyWidget의 Signing & Capabilities에서 팀·개발용 서명을 확인합니다.
# 연결된 iPhone을 실행 대상으로 선택하고 빌드·실행합니다.
echo "🚀 동기화 완료. Xcode Debug·개발용 서명 설정 후 실행 필요."
