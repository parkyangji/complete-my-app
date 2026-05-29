import { useNavigate } from "react-router";
import { LogOutAPI } from "../api/api";
import Header from "../components/Header";
import TitleHeader from "../components/TitleHeader"
import MyPageCard from "../components/user/MyPageCard"
import UserProfileSummary from "../components/user/UserProfileSummary"
import { useAPIRequest } from "../hooks/useAPIRequest";
import { resetUserSessionStores } from "../store/resetUserSessionStores";
import { useLoginStore } from "../store/useUserStore"

function MyPage() {
  const navigate = useNavigate();
  const loginUser = useLoginStore((state) => state.user);
  const nickname = loginUser?.user.nickname ?? "";
  const joinedAt = loginUser?.user.created_at ?? "";

  const { request: logout } = useAPIRequest<void>(LogOutAPI);

  async function logOutFn(e : React.MouseEvent<HTMLButtonElement>) {
    e.preventDefault();
    const response = await logout();
    if (response.success) {
      // localStorage.removeItem('token');
      resetUserSessionStores();
      navigate('/');
    }
  }

  return (
    <>
      <Header />
      <TitleHeader title="내 정보" description="완벽한 하루를 만들어봐요!" />
      <section className="flex flex-1 flex-col gap-5 bg-grey-bg px-5 pb-5 pt-5">
        <MyPageCard title="사용자 기본 정보">
          <UserProfileSummary nickname={nickname} joinedAt={joinedAt} />
        </MyPageCard>
        <MyPageCard title="앱 사용 방식 설정" isReady={false} />
        <MyPageCard title="데이터 관리" isReady={false} />
        <div className="mt-5 text-center">
          <button onClick={logOutFn} className="underline text-[0.875rem] text-[#b1b1b1]">
            로그아웃
          </button>
        </div>
      </section>
    </>
  )
}

export default MyPage
