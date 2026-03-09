// import { fetchLogin } from "../api/api";

import { login_api, LogOutAPI } from "../../api/api";
import type { LoginParams, LoginResult } from "../../api/types";
import { useAPIRequest } from "../../hooks/useAPIRequest";
import { useNavigate } from "react-router";
import { useLoginStore } from "../../store/useUserStore";

function LoginForm() {
  const navigate = useNavigate();

  const isLoggedIn = useLoginStore((state) => state.isLoggedIn);
  const setLogin = useLoginStore((state) => state.setLogin);
  const setLogout = useLoginStore((state) => state.setLogout);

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
      setLogout();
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
      // }
      setLogin(response.content as LoginResult);
      /// replace: true를 설정하면 뒤로가기를 했을 때 로그인 페이지가 다시 나오지 않습니다.
      navigate("/", { replace: true });
    }
  }
  return (
    !isLoggedIn ? <form action={formAction} id="login" className="flex flex-col self-stretch space-y-6">
      <div className="flex flex-col outline outline-1 outline-offset-[-1px] outline-stone-500 rounded-[10px]">
        <input id="username" type="username" name="username" required placeholder="아이디" autoComplete="username" className="outline-0 h-20 px-3 text-lg" />
        <input id="password" type="password" name="password" required placeholder="비밀번호" autoComplete="current-password"  className="border-t-[0.5px] outline-0 h-20 px-3 text-lg" />
      </div>
      {/* 로그인 버튼 */}
      <button className="bg-black py-5 rounded-[10px]">
        <div className="justify-start text-white text-xl font-semibold leading-8">로그인</div>
      </button>
    </form> : 
    <button className="logout" onClick={logOutFn}>
        로그아웃
    </button>
  )
}

export default LoginForm