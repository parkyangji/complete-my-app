import { BrowserRouter, Route, Routes } from "react-router"
import Layout from "./pages/Layout"
import Home from "./pages/Home"
import RegisterForm from "./components/user/RegisterForm"
import Login from "./pages/Login"
import GoalSetupLayout from "./pages/GoalSetupLayout"
import LoadingSpinner from "./components/LoadingSpinner"


function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* 네비게이션이 있는 페이지들 */}
        <Route path="/" element={<Layout />}>
          <Route index element={<Home />}/>
          <Route path="login" element={<Login />} />
          <Route path="register" element={<RegisterForm />} />
        </Route>
        <Route path="/setup" element={<GoalSetupLayout />} />
        {/* 네비게이션이 없는 페이지들 (그냥 독립적으로 선언) */}
        {/* <Route path="info" element={<info />} /> */}
      </Routes>
      <LoadingSpinner />
    </BrowserRouter>
  )
}

export default App
