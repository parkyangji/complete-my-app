import { Link } from "react-router"
import { ROUTES } from "../../constants/routes"

function HomeGuest() {
  return (
    <>
      <h1 className="text-title font-bold leading-[1.3] tracking-[-0.03em] text-[#080808]">
        안녕하세요.
      </h1>
      <div className="flex gap-3">
        <Link
          to={ROUTES.LOGIN}
          className="app-btn-outline"
        >
          로그인
        </Link>
        {/* <Link
          to={ROUTES.REGISTER}
          className="app-btn"
        >
          회원가입
        </Link> */}
      </div>
    </>
  )
}

export default HomeGuest
