import { Link } from "react-router"

function HomeGuest() {
  return (
    <>
      <h1 className="text-title font-bold leading-[1.3] tracking-[-0.03em] text-[#080808]">
        안녕하세요.
      </h1>
      <div className="mt-2 flex gap-3">
        <Link
          to="/login"
          className="rounded-[10px] border border-brand px-3 py-2 text-[0.75rem] font-bold tracking-[-0.03em] text-brand"
        >
          로그인
        </Link>
        <Link
          to="/register"
          className="rounded-[10px] bg-sub-brand px-3 py-2 text-[0.75rem] font-bold tracking-[-0.03em] text-brand"
        >
          회원가입
        </Link>
      </div>
    </>
  )
}

export default HomeGuest