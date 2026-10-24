import { BrowserRouter, Route, Routes } from "react-router"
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
import { connect_cores_test_api, get_csrf_token_api, get_init_user_api } from "./api/api"
import ProfileEdit from "./pages/ProfileEdit"
import { useLoginStore } from "./store/useUserStore"
import { useEffect } from "react"
import { useAPIRequest } from "./hooks/useAPIRequest"
import type { LoginDataResponse } from "./api/types"

// 앱 실행시 최초 1회 실행 되는 것들
// APP은 최상위 컴포넌트이므로 라우터 이동마다 실행되지 않고, 앱이 처음 로드될 때만 실행됩니다.
// if (typeof window !== 'undefined') {
//   get_csrf_token_api();
//   connect_cores_test_api();
// }

function App() {
  const setLogin = useLoginStore((state) => state.setLogin);
  const setLogout = useLoginStore((state) => state.setLogout);
  const { request: getLoginUser } = useAPIRequest<LoginDataResponse>(get_init_user_api);
  
  useEffect(() => {
    async function initializeApp() {
      try {
        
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
  }, [setLogin, setLogout]);

  return (
    <BrowserRouter>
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
    </BrowserRouter>
  )
}

export default App
