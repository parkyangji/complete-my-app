import Header from "../components/Header"
import kakaoLoginButton from "../assets/images/kakao_login_kr_medium.svg";
import { startKakaoLogin } from "../utils/auth/kakaoAuth";
import { Link, useSearchParams } from "react-router";
import { ROUTES } from "../constants/routes";

/**
 * 카카오 로그인과 이용 가이드 진입 링크, 취소·만료된 인증 요청의 재시작 안내를 표시한다.
 */
function Login() {
  const [searchParams] = useSearchParams();
  const oauthError = searchParams.get("oauth_error");
  const loginNotice = oauthError === "cancelled"
    ? "카카오 로그인이 취소되었어요. 원하시면 다시 로그인해주세요."
    : oauthError === "retry"
      ? "이미 처리되었거나 만료된 로그인 요청이에요. 다시 로그인해주세요."
      : null;

  /**
   * 카카오 인증을 시작한다.
   */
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
              <Link to={ROUTES.GUIDE} state={{ returnTo: ROUTES.LOGIN }} className="text-description text-grey underline underline-offset-3">앱 사용법 알아보기</Link>
              {loginNotice && <p role="status" className="text-center text-description leading-relaxed text-grey-dark">{loginNotice}</p>}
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
