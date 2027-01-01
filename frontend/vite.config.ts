import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite';

/**
 * 개발용 iOS 빌드에서만 일반 로그를 유지하고 배포 빌드에서는 제거한다.
 * 개발 서버 포트는 워크트리별 .env의 DEV_SERVER_PORT를 사용하고, 없으면 Vite 기본값(5173)을 따른다.
 */
export default defineConfig(({ command, mode }) => {
  const { DEV_SERVER_PORT } = loadEnv(mode, process.cwd(), 'DEV_SERVER_');

  return {
    // 지정한 포트를 이미 쓰고 있으면 다른 포트로 바꾸지 않고 오류를 낸다.
    server: DEV_SERVER_PORT ? { port: Number(DEV_SERVER_PORT), strictPort: true } : undefined,
    plugins: [
      react(),
      tailwindcss()
    ],
    esbuild: {
      pure: command === 'build' && process.env.KEEP_CONSOLE_LOGS !== 'true'
        ? ['console.log']
        : [],
    },
  };
})
