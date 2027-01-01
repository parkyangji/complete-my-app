#!/usr/bin/env bash
set -euo pipefail

echo "🚀 iOS 배포용 웹 빌드·동기화 (console.log 제거)..."

ROOT_DIR="$(cd "$(dirname "$0")" && pwd)"

cd "$ROOT_DIR/frontend"
KEEP_CONSOLE_LOGS=false npm run build -- --mode ios
KEEP_CONSOLE_LOGS=false npx cap sync ios

# 다음 작업: Xcode에서 App 스킴의 Archive > Build Configuration을 Release로 설정합니다.
# App·DailyWidget의 팀·서명·버전·빌드 번호를 확인하고 Product > Archive를 실행합니다.
# Organizer의 Distribute App에서 App Store 배포용 서명·프로파일을 확인하고 업로드합니다.
# App Store Connect에서 처리된 빌드를 선택해 테스트 또는 심사 제출을 진행합니다.
echo "🚀 동기화 완료. Xcode Release·배포용 서명 확인 후 Archive·업로드 필요."
