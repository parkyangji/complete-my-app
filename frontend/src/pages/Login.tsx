import Header from "../components/Header"
import kakaoLoginButton from "../assets/images/kakao_login_kr_medium.svg";
import { startKakaoLogin } from "../utils/auth/kakaoAuth";
import { Link } from "react-router";
import { ROUTES } from "../constants/routes";

function Login() {
  const handleKakaoLogin = async () => {
    await startKakaoLogin();
  };

  return (
    <>
      <Header />
      <div className="relative flex flex-1 items-center justify-center">
        <div className="w-70 flex flex-col justify-center items-center gap-[60px]">
            <h1 className="text-[3rem] font-extrabold leading-[1.1]">완벽<br/>주의</h1>
            <div className="flex flex-col justify-center items-center gap-6">
              <button type="button" onClick={() => void handleKakaoLogin()}>
                <img src={kakaoLoginButton} alt="카카오 로그인" />
              </button>
              <button type="button" className="text-description text-grey underline underline-offset-3">처음이신가요?</button>
            </div>
        </div>
        <nav aria-label="약관 및 정책" className="absolute inset-x-0 bottom-0 flex items-center justify-center gap-2 px-5 pb-5 pt-3 text-xs text-grey-dark">
          <Link to={ROUTES.PRIVACY} className="inline-flex items-center px-1 underline-offset-4 text-grey">개인정보 처리방침</Link>
          <span aria-hidden="true" className="text-grey">|</span>
          <Link to={ROUTES.TERMS} className="inline-flex items-center px-1 underline-offset-4 text-grey">서비스 이용약관</Link>
        </nav>
      </div>
    </>
  )
}

export default Login
