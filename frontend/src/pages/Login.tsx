import Header from "../components/Header"
import kakaoLoginButton from "../assets/images/kakao_login_kr_medium.svg";

function Login() {
  const KAKAO_REST_API_KEY = import.meta.env.VITE_KAKAO_REST_API_KEY;
  const KAKAO_REDIRECT_URI = import.meta.env.VITE_KAKAO_REDIRECT_URI;
  const KAKAO_REQUEST_AUTH_URI = import.meta.env.VITE_KAKAO_REQUEST_AUTH_URI;

  const handleKakaoLogin = () => {
    const kakaoAuthUrl = new URL(KAKAO_REQUEST_AUTH_URI);
    kakaoAuthUrl.searchParams.set("response_type", "code");
    kakaoAuthUrl.searchParams.set("client_id", KAKAO_REST_API_KEY);
    kakaoAuthUrl.searchParams.set("redirect_uri", KAKAO_REDIRECT_URI);

    window.location.href = kakaoAuthUrl.toString(); // 카카오 로그인 페이지로 인가 코드 요청
  };

  return (
    <>
      <Header />
      <div className="flex-1 flex justify-center">
        <div className="w-70 flex flex-col justify-center items-center gap-[60px]">
            <h1 className="text-[3rem] font-extrabold leading-[1.1]">완벽<br/>주의</h1>
            <div className="flex flex-col justify-center items-center gap-6">
              <button type="button" onClick={handleKakaoLogin}>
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
