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
import { connect_cores_test_api, exchange_mobile_auth_code_api, get_csrf_token_api, get_init_user_api } from "./api/api"
import ProfileEdit from "./pages/ProfileEdit"
import { useLoginStore } from "./store/useUserStore"
import { useEffect } from "react"
import { App as CapacitorApp } from "@capacitor/app"
import { Browser } from "@capacitor/browser"
import { Capacitor, type PluginListenerHandle } from "@capacitor/core"
import { useAPIRequest } from "./hooks/useAPIRequest"
import type { LoginDataResponse, MobileAuthExchangeRequest, MobileAuthExchangeResponse } from "./api/types"
import { getCallbackUrlCode } from "./utils/auth/kakaoAuth"
import { setMobileToken } from "./utils/auth/mobileTokenStorage"

// 앱 실행시 최초 1회 실행 되는 것들
// APP은 최상위 컴포넌트이므로 라우터 이동마다 실행되지 않고, 앱이 처음 로드될 때만 실행됩니다.
// if (typeof window !== 'undefined') {
//   get_csrf_token_api();
//   connect_cores_test_api();
// }

function App() {
  const setLogin = useLoginStore((state) => state.setLogin);
  const { request: getLoginUser } = useAPIRequest<LoginDataResponse>(get_init_user_api);
  const { request: exchangeMobileAuthCode } = useAPIRequest<MobileAuthExchangeResponse, MobileAuthExchangeRequest>(exchange_mobile_auth_code_api);
  const navigate = useNavigate();
  
  useEffect(() => {
    let appUrlOpenListener: PluginListenerHandle | undefined;

    const handleAppUrl = async (url: string) => { 
      try {
        const code = await getCallbackUrlCode(url);
        // const appInfo = await CapacitorApp.getInfo();
        const response = await exchangeMobileAuthCode({ code });
        if (response.success && response.content) {
          await setMobileToken(response.content.token);
          const loginData : LoginDataResponse = { user: response.content.user };
          setLogin(loginData);
          navigate(ROUTES.HOME, { replace: true });
          await Browser.close();
        }
      } catch (error) {
        console.error("앱 카카오 로그인 처리 중 오류 발생:", error);
      }
    };

    async function initializeApp() {
      try {
        if (Capacitor.isNativePlatform()) {
          // 실행 중인 앱으로 로그인 콜백 URL이 들어오는 경우
          // appUrlOpenListener 이전 구독을 해제해 리스너가 중복으로 쌓이는 것을 막습니다.
          appUrlOpenListener = await CapacitorApp.addListener("appUrlOpen", ({ url }) => {
            void handleAppUrl(url);
          });
          
          // URL을 눌러 앱이 처음 시작된 경우
          const launchUrl = await CapacitorApp.getLaunchUrl();
          if (launchUrl?.url) {
            await handleAppUrl(launchUrl.url);
          }
        }

        await get_csrf_token_api();
        await connect_cores_test_api();

        const response = await getLoginUser();
        if (response.success && response.content?.user) {
          setLogin(response.content);
        }
        
      } catch (error) {
        console.error("앱 초기화 중 오류 발생:", error);
      }
    }

    initializeApp();

    return () => {
      void appUrlOpenListener?.remove(); // 이벤트 구독 해제
    };
  }, [getLoginUser, navigate, setLogin]);

  return (
    <>
      <Routes>
        {/* 네비게이션이 있는 페이지들 */}
        <Route path={ROUTES.HOME} element={<Layout isNavVisible={true} />}>
          <Route index element={<Home />} />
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
        </Route>
      </Routes>
      <LoadingSpinner />
    </>
  )
}

export default App;
