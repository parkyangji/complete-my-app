import { Capacitor, registerPlugin } from "@capacitor/core";
import { API_PATH } from "../../constants/routes";

const plugin = registerPlugin<{
  sync(options: { baseURL: string; token: string }): Promise<void>;
  clear(): Promise<void>;
}>("DailyWidget");

let pending = Promise.resolve();

/**
 * 위젯 지원 여부 확인
 * @returns 
 */
export function supportsDailyWidget() {
  const platform = Capacitor.getPlatform();
  return platform === "ios" ||
    (platform === "android" && Capacitor.isPluginAvailable("DailyWidget")); // Android이면 DailyWidget 플러그인이 등록되어 있을 때만 true
}

/**
 * 위젯 작업을 순서대로 실행
 * 
 * 동기화와 삭제 요청이 동시에 실행되지 않도록, 이전 작업을 나타내는 pending 뒤에 새 작업을 연결합니다.
 * @param update 
 * @returns 
 */
function enqueue(update: () => Promise<void>) {
  if (!supportsDailyWidget()) return Promise.resolve(); // 위젯을 지원하지 않는 플랫폼에서는 아무 작업도 수행하지 않고 즉시 resolve되는 Promise를 반환합니다.
  const result = pending.then(update);
  pending = result.catch(() => {
    console.warn("홈 화면 위젯을 갱신하지 못했습니다.");
  });
  return pending;
}

/**
 * 로그인 상태에 맞춰 위젯 동기화
 * @param readToken 
 * @returns 
 */
export function syncDailyWidget(readToken: () => Promise<string | null>) {
  return enqueue(async () => {
    const token = await readToken(); // 토큰이 있으면 plugin.sync()에 API 주소와 토큰을 전달합니다.
    if (token) await plugin.sync({ baseURL: API_PATH, token });
    else await plugin.clear(); // 토큰이 없으면 plugin.clear()로 위젯 데이터를 지웁니다.
  });
}

/**
 * 위젯 데이터 삭제
 * @returns 
 */
export function clearDailyWidget() {
  return enqueue(() => plugin.clear());
}

/**
 * 위젯에서 들어온 링크인지 확인
 * @param raw 
 * @returns 
 */
export function isDailyWidgetURL(raw: string) {
  const url = new URL(raw);
  // 위젯에서 들어온 링크는 scheme이 com.complete.myapp이고 host가 widget이며 path가 /home인 URL입니다.
  return url.protocol === "com.complete.myapp:" && url.hostname === "widget" && url.pathname === "/home";
}
