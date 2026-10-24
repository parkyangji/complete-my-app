echo "🚀 Ios Test..."

ROOT_DIR="$(cd "$(dirname "$0")" && pwd)"

cd "$ROOT_DIR/frontend"
npm run build -- --mode ios
npx cap sync ios

echo "🚀 Ios sync Done..."