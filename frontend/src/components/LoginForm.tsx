// import { fetchLogin } from "../api/api";

import { useState } from "react";
import { login_api, LogOutAPI } from "../api/api";
import type { LoginParams, LoginResult } from "../api/types";
import { useAPIRequest } from "../hooks/useAPIRequest";

function LoginForm() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  // 1. loginAPI의 파라미터 타입(LoginParams) 체크
  // 2. res는 자동으로 ApiNormalizedResponse<LoginResult> 타입이 됨
  const { request: login } = useAPIRequest<LoginResult, LoginParams>(
    (params) => login_api(params)
  );
  const { request: logout } = useAPIRequest<void>(() => LogOutAPI());

  async function logOutFn(e : React.MouseEvent<HTMLButtonElement>) {
    e.preventDefault();
    const response = await logout();
    if (response.success) {
      // localStorage.removeItem('token');
      setIsLoggedIn(false);
    }
  }

  async function formAction(formData : FormData){
    const data: LoginParams = Object.fromEntries(formData) as unknown as LoginParams;
    console.log("login form - ", data);
    const response = await login(data);
    console.log("login response - ", response);
    if (response.success) {
      // const token = response.content?.token;
      // if (token) {
      //   // 로그인 성공 시 반드시 토큰을 브라우저에 저장해야 위 createOptions가 토큰을 찾아낼 수 있습니다.
      //   localStorage.setItem('token', token); 
        setIsLoggedIn(true);
      // }
    }
  }
  return (
    !isLoggedIn ? <form action={formAction} id="login">
      <div>
        <label>
          이메일 
          <input type="email" name="email" id="email" />
        </label>
      </div>
      <div>
        <label>
          비밀번호 
          <input type="password" name="password" id="password" />
        </label>
      </div>
      <button>로그인</button>
    </form> : 
    <button className="logout" onClick={logOutFn}>
        로그아웃
    </button>
  )
}

export default LoginForm