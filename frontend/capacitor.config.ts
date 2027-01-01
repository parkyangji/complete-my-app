import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.complete.myapp',
  appName: 'complete-my-app',
  webDir: 'dist',
  // 개발용 동기화에서만 로그를 유지하고 배포용·직접 동기화에서는 끈다.
  loggingBehavior: process.env.KEEP_CONSOLE_LOGS === 'true' ? 'debug' : 'none'
};

export default config;
