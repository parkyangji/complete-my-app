import Header from "../components/Header"
import kakaoLoginButton from "../assets/images/kakao_login_kr_medium.svg";
import { startKakaoLogin } from "../utils/auth/kakaoAuth";

function Login() {
  const handleKakaoLogin = async () => {
    await startKakaoLogin();
  };

  return (
    <>
      <Header />
      <div className="flex-1 flex justify-center">
        <div className="w-70 flex flex-col justify-center items-center gap-[60px]">
            <h1 className="text-[3rem] font-extrabold leading-[1.1]">완벽<br/>주의</h1>
            <div className="flex flex-col justify-center items-center gap-6">
              <button type="button" onClick={() => void handleKakaoLogin()}>
                <img src={kakaoLoginButton} alt="카카오 로그인" />
              </button>
              <button type="button" className="text-description text-grey underline underline-offset-3">처음이신가요?</button>
            </div>
        </div>
      </div>
    </>
  )
}

export default Login
