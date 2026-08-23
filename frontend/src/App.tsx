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


function App() {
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
        </Route>
      </Routes>
      <LoadingSpinner />
    </BrowserRouter>
  )
}

export default App
