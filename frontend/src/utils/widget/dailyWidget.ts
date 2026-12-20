import { Capacitor, registerPlugin } from "@capacitor/core";
import { API_PATH } from "../../constants/routes";

const plugin = registerPlugin<{
  sync(options: { baseURL: string; token: string }): Promise<void>;
  clear(): Promise<void>;
}>("DailyWidget");

let pending = Promise.resolve();

export function supportsDailyWidget() {
  const platform = Capacitor.getPlatform();
  return platform === "ios" ||
    (platform === "android" && Capacitor.isPluginAvailable("DailyWidget"));
}

function enqueue(update: () => Promise<void>) {
  if (!supportsDailyWidget()) return Promise.resolve();
  const result = pending.then(update);
  pending = result.catch(() => {
    console.warn("홈 화면 위젯을 갱신하지 못했습니다.");
  });
  return pending;
}

export function syncDailyWidget(readToken: () => Promise<string | null>) {
  return enqueue(async () => {
    const token = await readToken();
    if (token) await plugin.sync({ baseURL: API_PATH, token });
    else await plugin.clear();
  });
}

export function clearDailyWidget() {
  return enqueue(() => plugin.clear());
}

export function isDailyWidgetURL(raw: string) {
  const url = new URL(raw);
  return url.protocol === "com.complete.myapp:" && url.hostname === "widget" && url.pathname === "/home";
}
