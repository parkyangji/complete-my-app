import { BrowserRouter, Route, Routes } from "react-router"
import Layout from "./pages/Layout"
import Home from "./pages/Home"
import Login from "./pages/Login"
import LoadingSpinner from "./components/LoadingSpinner"
import Register from "./pages/Register"
import GoalSetup from "./pages/GoalSetup"
import MyPage from "./pages/MyPage"
import Record from "./pages/Record"


function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* 네비게이션이 있는 페이지들 */}
        <Route path="/" element={<Layout isNavVisible={true} />}>
          <Route index element={<Home />}/>
          <Route path="record" element={<Record />} />
          <Route path="mypage" element={<MyPage />} />
        </Route>
        {/* 네비게이션이 없는 페이지들 (그냥 독립적으로 선언) */}
        <Route path="/" element={<Layout isNavVisible={false} />}>
          <Route path="register" element={<Register />} />
          <Route path="setup" element={<GoalSetup />} />
          <Route path="login" element={<Login />} />
        </Route>
      </Routes>
      <LoadingSpinner />
    </BrowserRouter>
  )
}

export default App
