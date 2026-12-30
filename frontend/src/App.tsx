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
import AppGuidePage from "./pages/AppGuidePage"
import OnboardingGate from "./components/guide/OnboardingGate"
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
import { useAlertStore } from "./store/useAlertStore"
import { clearDailyWidget, isDailyWidgetURL, supportsDailyWidget, syncDailyWidget } from "./utils/widget/dailyWidget"

/**
 * 사용자 초기화·브라우저 캐시 복원·앱 이벤트를 처리하고 서비스 화면의 라우트를 구성한다.
 */
function App() {
  const [isInitializing, setIsInitializing] = useState(true);
  const setLogin = useLoginStore((state) => state.setLogin);
  const { request: getLoginUserDailyGoals } = useAPIRequest<LoginUserDailyGoalsResponse>(get_login_user_daily_goals_api);
  const { request: exchangeMobileAuthCode } = useAPIRequest<MobileAuthExchangeResponse, MobileAuthExchangeRequest>(exchange_mobile_auth_code_api);
  const navigate = useNavigate();
  
  /**
   * 앱 초기화 시점에 수행해야 하는 작업들을 순차적으로 처리하기 위해 Promise를 큐잉하는 구조를 사용한다.
   */
  const initialization = useRef<{
    csrf?: Promise<unknown>;
    startup?: Promise<void>;
    queue: Promise<void>;
    callbacks: Map<string, Promise<void>>;
  }>({ queue: Promise.resolve(), callbacks: new Map() });

  // 사용자·목표 초기 조회, 모바일 로그인 및 URL 이벤트 처리
  useEffect(() => {
    let disposed = false; // useEffect가 정리(cleanup)됐는지 표시하는 변수 
    let appUrlOpenListener: PluginListenerHandle | undefined; // 앱이 URL로 열릴 때 실행할 이벤트 리스너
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

    // 초기 실행 함수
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

    /**
     * 브라우저가 이전 문서를 캐시에서 복원하면 서버 세션 기준으로 사용자와 목표를 다시 조회한다.
     */
    function handlePageShow(event: PageTransitionEvent) {
      if (!event.persisted) return;

      setIsInitializing(true);
      void enqueue(() => loadInitialData(false))
        .catch((error) => {
          console.error("복원된 화면의 사용자 정보를 조회하지 못했습니다:", error);
          useAlertStore.getState().showAlert({
            type: "error",
            message: "로그인 상태를 확인하지 못했어요. 연결 상태를 확인하고 새로고침해주세요.",
          });
        })
        .finally(() => {
          if (!disposed) setIsInitializing(false);
        });
    }

    window.addEventListener("pageshow", handlePageShow);
    void initializeApp();
    return () => {
      disposed = true;
      window.removeEventListener("pageshow", handlePageShow);
      void appUrlOpenListener?.remove();
    };
  }, [exchangeMobileAuthCode, getLoginUserDailyGoals, navigate, setLogin]);

  const loginUser = useLoginStore((state) => state.user);
  const goals = useDailyRecordGoalsStore((state) => state.dailyRecordGoals);

  // 로그인 사용자와 목표 내용을 위젯에 동기화
  useEffect(() => {
    if (loginUser) void syncDailyWidget(getMobileToken);
  }, [loginUser, goals]);

  // 	백그라운드에 있던 앱이 활성화되면 위젯 동기화 및 목표 재조회 필요 표시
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
        <Route element={<OnboardingGate isInitializing={isInitializing} />}>
          {/* 네비게이션이 있는 페이지들 */}
          <Route path={ROUTES.HOME} element={<Layout isNavVisible={true} />}>
            <Route index element={<Home isInitializing={isInitializing} />} />
            <Route path={ROUTES.RECORD} element={<Record />} />
            <Route path={ROUTES.MY_PAGE} element={<MyPage />} />
          </Route>
          {/* 네비게이션이 없는 서비스 페이지들 */}
          <Route path={ROUTES.HOME} element={<Layout isNavVisible={false} />}>
            <Route path={ROUTES.REGISTER} element={<Register />} />
            <Route path={ROUTES.SETUP} element={<GoalSetup />} />
            <Route path={ROUTES.LOGIN} element={<Login />} />
            <Route path={ROUTES.DEADLINE_SETTING} element={<DeadlineSetting />} />
            <Route path={ROUTES.PROFILE_EDIT} element={<ProfileEdit />} />
          </Route>
        </Route>
        <Route element={<Layout isNavVisible={false} />}>
          <Route path={ROUTES.ONBOARDING} element={<AppGuidePage mode="onboarding" isInitializing={isInitializing} />} />
          <Route path={ROUTES.GUIDE} element={<AppGuidePage mode="preview" />} />
          <Route path={ROUTES.PRIVACY} element={<LegalDocumentPage type="privacy" />} />
          <Route path={ROUTES.TERMS} element={<LegalDocumentPage type="terms" />} />
        </Route>
      </Routes>
      <LoadingSpinner />
    </>
  )
}

export default App;
