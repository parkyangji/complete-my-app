import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite';

/** 개발용 iOS 빌드에서만 일반 로그를 유지하고 배포 빌드에서는 제거한다. */
export default defineConfig(({ command }) => ({
  plugins: [
    react(), 
    tailwindcss()
  ],
  esbuild: {
    pure: command === 'build' && process.env.KEEP_CONSOLE_LOGS !== 'true'
      ? ['console.log']
      : [],
  },
}))
