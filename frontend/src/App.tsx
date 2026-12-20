import { Route, Routes, useNavigate } from "react-router"
import Layout from "./pages/Layout"
import Home from "./pages/Home"
import Login from "./pages/Login"
import LoadingSpinner from "./components/LoadingSpinner"
import Register from "./pages/Register"
import GoalSetup from "./pages/GoalSetup"
import MyPage from "./pages/MyPage"
import Record from "./pages/Record"
import DeadlineSetting from "./pages/DeadlineSetting"
import { ROUTES } from "./constants/routes"
import { exchange_mobile_auth_code_api, get_csrf_token_api, get_login_user_daily_goals_api } from "./api/api"
import ProfileEdit from "./pages/ProfileEdit"
import LegalDocumentPage from "./pages/LegalDocumentPage"
import { useLoginStore } from "./store/useUserStore"
import { useEffect, useRef, useState } from "react"
import { App as CapacitorApp } from "@capacitor/app"
import { Browser } from "@capacitor/browser"
import { Capacitor, type PluginListenerHandle } from "@capacitor/core"
import { useAPIRequest } from "./hooks/useAPIRequest"
import type { LoginUserDailyGoalsResponse, MobileAuthExchangeRequest, MobileAuthExchangeResponse } from "./api/types"
import { getCallbackUrlCode } from "./utils/auth/kakaoAuth"
import { getMobileToken, setMobileToken } from "./utils/auth/mobileTokenStorage"
import { useDailyRecordGoalsStore } from "./store/useDailyRecordGoalStore"
import { resetUserSessionStores } from "./store/resetUserSessionStores"

import { clearDailyWidget, isDailyWidgetURL, supportsDailyWidget, syncDailyWidget } from "./utils/widget/dailyWidget"

function App() {
  const [isInitializing, setIsInitializing] = useState(true);
  const setLogin = useLoginStore((state) => state.setLogin);
  const { request: getLoginUserDailyGoals } = useAPIRequest<LoginUserDailyGoalsResponse>(get_login_user_daily_goals_api);
  const { request: exchangeMobileAuthCode } = useAPIRequest<MobileAuthExchangeResponse, MobileAuthExchangeRequest>(exchange_mobile_auth_code_api);
  const navigate = useNavigate();
  
  const initialization = useRef<{
    csrf?: Promise<unknown>;
    startup?: Promise<void>;
    queue: Promise<void>;
    callbacks: Map<string, Promise<void>>;
  }>({ queue: Promise.resolve(), callbacks: new Map() });

  useEffect(() => {
    let disposed = false;
    let appUrlOpenListener: PluginListenerHandle | undefined;
    const state = initialization.current;

    async function loadInitialData(showGlobalSpinner = true) {
      const response = await getLoginUserDailyGoals(undefined, showGlobalSpinner);
      if (!response.success || !response.content) {
        throw new Error(response.message || "초기 사용자 정보를 조회하지 못했습니다.");
      }
      const data = response.content;
      if (!data.user) {
        resetUserSessionStores();
        await clearDailyWidget();
        return;
      }
      const dailyGoalsStore = useDailyRecordGoalsStore.getState();
      // Home이 로그인 상태를 보기 전에 목표 조회 완료 상태부터 반영한다.
      dailyGoalsStore.setDailyGoalsSummary(data.daily_goals);
      dailyGoalsStore.setHasLoadedDailyGoals(true);
      setLogin({ user: data.user });
    }

    function enqueue(task: () => Promise<void>) {
      const pending = state.queue.then(async () => {
        state.csrf ??= get_csrf_token_api();
        await state.csrf;
        await task();
      });
      state.queue = pending.catch(() => {});
      return pending;
    }

    async function handleAppUrl(url: string) {
      if (isDailyWidgetURL(url)) {
        await enqueue(loadInitialData);
        navigate(ROUTES.HOME, { replace: true });
        return;
      }
      const code = await getCallbackUrlCode(url);
      const previous = state.callbacks.get(code);
      if (previous) return previous;

      const pending = enqueue(async () => {
        const response = await exchangeMobileAuthCode({ code });
        if (!response.success || !response.content) {
          throw new Error(response.message || "앱 로그인에 실패했습니다.");
        }
        await clearDailyWidget();
        await setMobileToken(response.content.token);
        await loadInitialData();
        navigate(ROUTES.HOME, { replace: true });
        await Browser.close();
      });
      // 시작 URL과 실행 중 이벤트로 같은 일회용 코드가 전달돼도 한 번만 교환한다.
      state.callbacks.set(code, pending);
      return pending;
    }

    async function initializeApp() {
      try {
        let launchUrl: string | undefined;
        if (Capacitor.isNativePlatform()) {
          appUrlOpenListener = await CapacitorApp.addListener("appUrlOpen", ({ url }) => {
            void handleAppUrl(url).catch((error) => {
              console.error("앱 링크 처리 중 오류 발생:", error);
            });
          });
          if (disposed) {
            await appUrlOpenListener.remove();
            return;
          }
          launchUrl = (await CapacitorApp.getLaunchUrl())?.url;
        }
        if (disposed) return;
        state.startup ??= launchUrl
          ? handleAppUrl(launchUrl)
          : enqueue(() => loadInitialData(window.location.pathname !== ROUTES.HOME));
        await state.startup;
      } catch (error) {
        console.error("앱 초기화 중 오류 발생:", error);
      } finally {
        if (!disposed) setIsInitializing(false);
      }
    }

    void initializeApp();
    return () => {
      disposed = true;
      void appUrlOpenListener?.remove();
    };
  }, [exchangeMobileAuthCode, getLoginUserDailyGoals, navigate, setLogin]);

  const loginUser = useLoginStore((state) => state.user);
  const goals = useDailyRecordGoalsStore((state) => state.dailyRecordGoals);

  useEffect(() => {
    if (loginUser) void syncDailyWidget(getMobileToken);
  }, [loginUser, goals]);

  useEffect(() => {
    if (!supportsDailyWidget()) return;
    const listener = CapacitorApp.addListener("appStateChange", ({ isActive }) => {
      if (!isActive || !useLoginStore.getState().user) return;
      void syncDailyWidget(getMobileToken);
      useDailyRecordGoalsStore.getState().setHasLoadedDailyGoals(false);
    });
    return () => { void listener.then((handle) => handle.remove()); };
  }, []);

  return (
    <>
      <Routes>
        {/* 네비게이션이 있는 페이지들 */}
        <Route path={ROUTES.HOME} element={<Layout isNavVisible={true} />}>
          <Route index element={<Home isInitializing={isInitializing} />} />
          <Route path={ROUTES.RECORD} element={<Record />} />
          <Route path={ROUTES.MY_PAGE} element={<MyPage />} />
        </Route>
        {/* 네비게이션이 없는 페이지들 (그냥 독립적으로 선언) */}
        <Route path={ROUTES.HOME} element={<Layout isNavVisible={false} />}>
          <Route path={ROUTES.REGISTER} element={<Register />} />
          <Route path={ROUTES.SETUP} element={<GoalSetup />} />
          <Route path={ROUTES.LOGIN} element={<Login />} />
          <Route path={ROUTES.DEADLINE_SETTING} element={<DeadlineSetting />} />
          <Route path={ROUTES.PROFILE_EDIT} element={<ProfileEdit />} />
          <Route path={ROUTES.PRIVACY} element={<LegalDocumentPage type="privacy" />} />
          <Route path={ROUTES.TERMS} element={<LegalDocumentPage type="terms" />} />
        </Route>
      </Routes>
      <LoadingSpinner />
    </>
  )
}

export default App;
