import { SecureStorage, KeychainAccess } from "@aparajita/capacitor-secure-storage";
import { Capacitor } from "@capacitor/core";

import { clearDailyWidget } from "../widget/dailyWidget";

const TOKEN_KEY = "sanctum_token";
let configurePromise: Promise<void> | null = null;

function configureSecureStorage(): Promise<void> {
  if (!configurePromise) {
    configurePromise = Promise.all([
      SecureStorage.setKeyPrefix("complete_my_app_"),
      SecureStorage.setDefaultKeychainAccess(KeychainAccess.whenUnlockedThisDeviceOnly),
    ]).then(() => undefined);
  }

  return configurePromise;
}

export async function getMobileToken(): Promise<string | null> {
  if (!Capacitor.isNativePlatform()) return null;

  await configureSecureStorage();
  const token = await SecureStorage.get(TOKEN_KEY);

  return typeof token === "string" ? token : null;
}

export async function setMobileToken(token: string): Promise<void> {
  if (!Capacitor.isNativePlatform()) return;

  await configureSecureStorage();
  await SecureStorage.set(TOKEN_KEY, token);
}

export async function removeMobileToken(): Promise<void> {
  if (!Capacitor.isNativePlatform()) return;

  await configureSecureStorage();
  try {
    await SecureStorage.remove(TOKEN_KEY);
  } finally {
    await clearDailyWidget();
  }
}
