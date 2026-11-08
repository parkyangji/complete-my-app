import { useNavigate } from "react-router";
import { get_my_page_summary_api, LogOutAPI } from "../api/api";
import Header from "../components/Header";
import MyPageCard from "../components/user/mypage/MyPageCard"
import UserProfileSummary from "../components/user/mypage/UserProfileSummary"
import { useAPIRequest } from "../hooks/useAPIRequest";
import { resetUserSessionStores } from "../store/resetUserSessionStores";
import { useLoginStore } from "../store/useUserStore"
import { useMypageSummaryStore } from "../store/useMypageSummaryStore";
import MyPageCardItem from "../components/user/mypage/MyPageCardItem";
import type { UserMyPageSummaryResponse } from "../api/types";
import { useEffect } from "react";
import { formatToMeridiemTime } from "../utils/utils";
import { ROUTES } from "../constants/routes";
import { removeMobileToken } from "../utils/auth/mobileTokenStorage";

function MyPage() {
  const navigate = useNavigate();
  const loginUser = useLoginStore((state) => state.user);
  const nickname = loginUser?.user.nickname ?? "";
  const joinedAt = loginUser?.user.created_at ?? "";
  const defaultProfileUrl = loginUser?.user.default_profile_url ?? "";
  const mypageSummary = useMypageSummaryStore((state) => state.mypageSummary);
  const setMypageSummary = useMypageSummaryStore((state) => state.setMypageSummary);

  const { request: logout } = useAPIRequest<void>(LogOutAPI);
  const { request: getMyPageSummary } = useAPIRequest<UserMyPageSummaryResponse>(get_my_page_summary_api);

  async function logOutFn(e : React.MouseEvent<HTMLButtonElement>) {
    e.preventDefault();
    const response = await logout();
    if (response.success) {
      await removeMobileToken();
      resetUserSessionStores();
      navigate(ROUTES.HOME);
    }
  }

  useEffect(() => {
    const loadData = async () => {
      // TODO : 장크/프레임 드랍에 따른 처리 필요, Chrome DevTools의 Performance(성능) 탭을 이용한 디버깅 필요
      const result = await getMyPageSummary();
      console.log("getMyPageSummary - ", result);
      if (!result.content) return;

      setMypageSummary(result.content);
    };

    loadData();
  }, []);

  return (
    <>
      <Header title="내 정보" />
      <section className="flex flex-1 flex-col gap-5 bg-grey-bg px-5 pb-5 pt-5 overflow-y-auto">
        <MyPageCard>
          <UserProfileSummary
            nickname={nickname}
            joinedAt={joinedAt}
            profileUrl={mypageSummary.profile_url ?? defaultProfileUrl}
            onClick={() => navigate(ROUTES.PROFILE_EDIT)}
          />
        </MyPageCard>
        {/* 2026.07.11 by yang 우선 기본 기능에 집중하기 위해 완벽주의 점검 기능은 제거. 추후 필요 시 다시 추가 가능.
         <MyPageCard title="사용자 기본 정보" >
          <MyPageCardItem title="완벽주의 점검" description="나의 완벽주의는 어느 정도인지 테스트 해볼 수 있어요!" onClick={() => {}} isReady={false}  />
        </MyPageCard> */}
        <MyPageCard title="앱 사용 방식 설정" >
          <MyPageCardItem title="하루 마감 시간 설정" value={formatToMeridiemTime(mypageSummary.day_ends_at)} description="마감 시간을 설정할 수 있어요!" onClick={() => navigate(ROUTES.DEADLINE_SETTING)} />
        </MyPageCard>
        <MyPageCard title="데이터 관리" >
          <MyPageCardItem title="전체 기록 초기화" description="모든 기록이 삭제됩니다." onClick={() => {}} />
          <MyPageCardItem title="회원 탈퇴" description="계정이 삭제됩니다." onClick={() => {}} />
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
