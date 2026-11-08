import { Browser } from "@capacitor/browser";
import { Capacitor } from "@capacitor/core";
import type { AuthClientType } from "../../api/types";
import { API_PATH } from "../../constants/routes";

const MOBILE_CALLBACK_PROTOCOL = "com.complete.myapp:";
const MOBILE_CALLBACK_HOST = "oauth";
const MOBILE_CALLBACK_PATH = "/kakao/complete";

const get_kakao_login_start_url = (client: AuthClientType): string => {
  const url = new URL(`${API_PATH}/oauth/kakao/start`);
  url.searchParams.set("client", client);
  return url.toString();
};

export async function startKakaoLogin(): Promise<void> {
  if (Capacitor.isNativePlatform()) {
    await Browser.open({
      url: get_kakao_login_start_url("mobile"),
      presentationStyle: "fullscreen",
    });
    return;
  }

  window.location.assign(get_kakao_login_start_url("web"));
}

export async function getCallbackUrlCode(url: string): Promise<string> {
  const callbackUrl = new URL(url);
  const isExpectedCallback = callbackUrl.protocol === MOBILE_CALLBACK_PROTOCOL
    && callbackUrl.hostname === MOBILE_CALLBACK_HOST
    && callbackUrl.pathname === MOBILE_CALLBACK_PATH;

  if (!isExpectedCallback) {
    throw new Error("예상하지 못한 콜백 URL입니다.");
  }

  const code = callbackUrl.searchParams.get("code");
  if (!code) {
    throw new Error("카카오 로그인 일회용 코드가 없습니다.");
  }

  return code;
}
