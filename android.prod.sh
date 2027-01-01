#!/usr/bin/env bash
set -euo pipefail

echo "🚀 Android 배포용 웹 빌드·동기화 (console.log 제거)..."

ROOT_DIR="$(cd "$(dirname "$0")" && pwd)"

cd "$ROOT_DIR/frontend"
KEEP_CONSOLE_LOGS=false npm run build -- --mode android
KEEP_CONSOLE_LOGS=false npx cap sync android

# 다음 작업: Android Studio에서 버전 이름·versionCode와 업로드 키스토어를 확인합니다.
# Generate Signed Bundle / APK에서 Android App Bundle과 release를 선택해 서명된 AAB를 생성합니다.
# 키스토어·암호는 Git에 저장하지 않고, 생성한 AAB를 Play Console에 업로드합니다.
# Play Console에서 테스트 또는 심사·출시 절차를 진행합니다.
echo "🚀 동기화 완료. Android Release·업로드용 서명 설정 후 AAB 생성·업로드 필요."
