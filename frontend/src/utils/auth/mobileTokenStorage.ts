/**
 * SecureStorage 플러그인이 운영체제에 맞는 보안 기능으로 로그인 토큰을 보관합니다.
 * - iOS: Keychain에 저장합니다.
 * - Android: Android Keystore로 보호하는 암호화된 저장 공간에 저장합니다.
 */
import { SecureStorage, KeychainAccess } from "@aparajita/capacitor-secure-storage";
import { Capacitor } from "@capacitor/core";
import { clearDailyWidget } from "../widget/dailyWidget";

const TOKEN_KEY = "sanctum_token";
let configurePromise: Promise<void> | null = null;

/**
 * 보안 저장소의 공통 설정을 준비하는 내부 함수
 * @returns 
 */
function configureSecureStorage(): Promise<void> {
  if (!configurePromise) {
    configurePromise = Promise.all([
      SecureStorage.setKeyPrefix("complete_my_app_"),
      SecureStorage.setDefaultKeychainAccess(KeychainAccess.whenUnlockedThisDeviceOnly), // iOS에서 앱이 잠금 상태일 때는 토큰을 읽을 수 없도록 설정
    ]).then(() => undefined);
  }

  return configurePromise;
}

/**
 * 저장된 로그인 토큰을 읽습니다
 * @returns 
 */
export async function getMobileToken(): Promise<string | null> {
  if (!Capacitor.isNativePlatform()) return null;

  await configureSecureStorage();
  const token = await SecureStorage.get(TOKEN_KEY);

  return typeof token === "string" ? token : null;
}

/**
 * 로그인 토큰을 저장합니다
 * @param token 
 * @returns 
 */
export async function setMobileToken(token: string): Promise<void> {
  if (!Capacitor.isNativePlatform()) return;

  await configureSecureStorage();
  await SecureStorage.set(TOKEN_KEY, token);
}

/**
 * 로그인 토큰을 삭제합니다
 * @returns 
 */
export async function removeMobileToken(): Promise<void> {
  if (!Capacitor.isNativePlatform()) return;

  await configureSecureStorage();
  try {
    await SecureStorage.remove(TOKEN_KEY);
  } finally {
    await clearDailyWidget();
  }
}
