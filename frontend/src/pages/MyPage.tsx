import { useNavigate } from "react-router";
import { LogOutAPI } from "../api/api";
import Header from "../components/Header";
import MyPageCard from "../components/user/mypage/MyPageCard"
import UserProfileSummary from "../components/user/mypage/UserProfileSummary"
import { useAPIRequest } from "../hooks/useAPIRequest";
import { resetUserSessionStores } from "../store/resetUserSessionStores";
import { useLoginStore } from "../store/useUserStore"
import MyPageCardItem from "../components/user/mypage/MyPageCardItem";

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
      <Header title="내 정보" />
      <section className="flex flex-1 flex-col gap-5 bg-grey-bg px-5 pb-5 pt-5 overflow-y-auto">
        <MyPageCard>
          <UserProfileSummary nickname={nickname} joinedAt={joinedAt} />
        </MyPageCard>
        <MyPageCard title="사용자 기본 정보" isReady={true} >
          <MyPageCardItem title="완벽주의 점검" description="나의 완벽주의는 어느 정도인지 테스트 해볼 수 있어요!" />
        </MyPageCard>
        <MyPageCard title="앱 사용 방식 설정" isReady={true} >
          <MyPageCardItem title="하루 마감 시간 설정" description="마감 시간을 설정할 수 있어요!" />
        </MyPageCard>
        <MyPageCard title="데이터 관리" isReady={true}>
          <MyPageCardItem title="전체 기록 초기화" description="모든 기록이 삭제됩니다." />
          <MyPageCardItem title="회원 탈퇴" description="계정이 삭제됩니다." />
        </MyPageCard>
        <div className="text-center">
          <button onClick={logOutFn} className="underline text-[0.8rem] text-[#b1b1b1]">
            로그아웃
          </button>
        </div>
      </section>
    </>
  )
}

export default MyPage
