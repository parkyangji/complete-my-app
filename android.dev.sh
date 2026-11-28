#!/bin/sh
set -e

echo "🚀 Android Test..."

ROOT_DIR="$(cd "$(dirname "$0")" && pwd)"

cd "$ROOT_DIR/frontend"
npm run build -- --mode android
npx cap sync android

echo "🚀 Android sync Done..."
