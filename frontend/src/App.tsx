import { BrowserRouter, Route, Routes } from "react-router"
import Layout from "./pages/Layout"
import Home from "./pages/Home"
import LoginForm from "./components/LoginForm"
import RegisterForm from "./components/RegisterForm"


function App() {

  return (
    <BrowserRouter>
      <Routes>
        {/* 네비게이션이 있는 페이지들 */}
        <Route path="/" element={<Layout />}>
          <Route index element={<Home />}/>
          <Route path="login" element={<LoginForm />} />
          <Route path="register" element={<RegisterForm />} />
        </Route>

        {/* 네비게이션이 없는 페이지들 (그냥 독립적으로 선언) */}
        {/* <Route path="info" element={<info />} /> */}
      </Routes>
    </BrowserRouter>
  )
}

export default App
