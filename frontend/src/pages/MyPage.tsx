import { useNavigate } from "react-router";
import { get_my_page_summary_api, LogOutAPI, reset_records_api, withdraw_api } from "../api/api";
import Header from "../components/Header";
import Skeleton from "../components/common/Skeleton";
import MyPageCard from "../components/user/mypage/MyPageCard"
import UserProfileSummary from "../components/user/mypage/UserProfileSummary"
import { useAPIRequest } from "../hooks/useAPIRequest";
import { resetUserSessionStores } from "../store/resetUserSessionStores";
import { useLoginStore } from "../store/useUserStore"
import { useMypageSummaryStore } from "../store/useMypageSummaryStore";
import MyPageCardItem from "../components/user/mypage/MyPageCardItem";
import type { UserMyPageSummaryResponse } from "../api/types";
import { useEffect, useState } from "react";
import { formatToMeridiemTime } from "../utils/utils";
import { ROUTES } from "../constants/routes";
import { removeMobileToken } from "../utils/auth/mobileTokenStorage";
import { useModalStore } from "../store/useModalStore";
import { useAlertStore } from "../store/useAlertStore";
import { useDailyRecordGoalsStore } from "../store/useDailyRecordGoalStore";

/**
 * 계정 정보와 사용자 설정, 이용 가이드 및 데이터 관리 메뉴를 표시한다.
 */
function MyPage() {
  const navigate = useNavigate();
  const [hasSettledSummary, setHasSettledSummary] = useState(false);
  const loginUser = useLoginStore((state) => state.user);
  const nickname = loginUser?.user.nickname ?? "";
  const joinedAt = loginUser?.user.created_at ?? "";
  const defaultProfileUrl = loginUser?.user.default_profile_url ?? "";
  const mypageSummary = useMypageSummaryStore((state) => state.mypageSummary);
  const setMypageSummary = useMypageSummaryStore((state) => state.setMypageSummary);
  const confirmModal = useModalStore((state) => state.confirmModal);
  const showAlert = useAlertStore((state) => state.showAlert);
  const resetDailyGoals = useDailyRecordGoalsStore((state) => state.resetDailyGoals);
  const setStreakCount = useDailyRecordGoalsStore((state) => state.setStreakCount);

  const { request: logout } = useAPIRequest<void>(LogOutAPI);
  const { request: getMyPageSummary } = useAPIRequest<UserMyPageSummaryResponse>(
    get_my_page_summary_api, false, false
  );
  const { request: resetRecords } = useAPIRequest<void>(reset_records_api);
  const { request: withdraw } = useAPIRequest(withdraw_api);

  async function handleWithdraw() {
    try {
      const isConfirmed = await confirmModal({
        title: "정말 탈퇴할까요?",
        message: "계정과 프로필, 설정한 모든 목표, 일별 기록과 메모, 기록 초기화 이력이 삭제돼요. 탈퇴 후에는 복구할 수 없어요.\n\n카카오로 가입했다면 로그인 연결도 해제돼요.",
        confirmText: "회원 탈퇴",
        isDestructive: true,
      });
      if (!isConfirmed) return;

      const result = await withdraw();
      if (!result.success) {
        showAlert({ type: "error", message: result.message || "탈퇴 요청을 처리하지 못했어요. 다시 시도해 주세요." });
        return;
      }

      // 요청 접수 이후에는 이미 서버에서 인증정보가 폐기된 상태다.
      try {
        await removeMobileToken();
      } catch {
        console.error("폐기된 모바일 인증정보를 기기에서 제거하지 못했습니다.");
      }
      resetUserSessionStores();
      navigate(ROUTES.HOME, { replace: true });
      showAlert({
        type: "success",
        message: result.message || (result.content?.status === "withdrawal_pending"
          ? "탈퇴 요청이 접수됐어요. 연결 해제 및 데이터 정리를 진행하고 있어요."
          : "회원 탈퇴가 완료됐어요."),
      });
    } catch {
      showAlert({ type: "error", message: "탈퇴 결과를 확인하지 못했어요. 연결 상태를 확인하고 앱을 새로 열어 확인해 주세요." });
    }
  }

  async function handleResetRecords() {
    try {
      const isConfirmed = await confirmModal({
        title: "전체 기록을 초기화할까요?",
        message: "오늘을 포함한 모든 일별 기록, 메모, 달성 내역과 과거 목표 이력이 삭제돼요. \n 단, 현재 설정한 목표, 사용자 설정 관련 정보는 유지돼요. \n 초기화한 기록은 앱에서 복구할 수 없어요.",
        confirmText: "초기화하기",
        isDestructive: true,
      });
      if (!isConfirmed) return;

      const result = await resetRecords();
      if (!result.success) {
        showAlert({ type: "error", message: result.message || "기록을 초기화하지 못했어요. 다시 시도해 주세요." });
        return;
      }

      // 계정과 설정된 목표는 유지하고, 오늘 기록과 연속 기록만 비운다.
      // 다음 홈 진입 시 hasLoadedDailyGoals=false에 따라 서버에서 다시 조회한다.
      resetDailyGoals();
      setStreakCount(0);
      showAlert({ type: "success", message: result.message || "전체 기록이 초기화됐어요." });
    } catch {
      showAlert({ type: "error", message: "초기화 결과를 확인하지 못했어요. 네트워크 연결을 확인하고 다시 시도해 주세요." });
    }
  }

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
    let cancelled = false;
    /** 내 정보를 조회하고 실패 시 원본 오류를 제외한 고정 문구만 기록한다. */
    const loadData = async () => {
      try {
        const result = await getMyPageSummary();
        if (!cancelled && result.success && result.content) {
          setMypageSummary(result.content);
        }
      } catch {
        if (!cancelled) console.error("내 정보를 불러오지 못했습니다.");
      } finally {
        if (!cancelled) setHasSettledSummary(true);
      }
    };

    void loadData();
    return () => {
      cancelled = true;
    };
  }, [getMyPageSummary, setMypageSummary]);

  const deadlineValue = mypageSummary.day_ends_at
    ? formatToMeridiemTime(mypageSummary.day_ends_at)
    : hasSettledSummary ? "불러오지 못했어요" : (
      <>
        <span className="sr-only">마감 시간을 불러오는 중</span>
        <Skeleton className="ml-auto h-4 w-16" />
      </>
    );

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
          <MyPageCardItem title="하루 마감 시간 설정" value={deadlineValue} description="마감 시간을 설정할 수 있어요!" onClick={() => navigate(ROUTES.DEADLINE_SETTING)} />
        </MyPageCard>
        <MyPageCard title="이용 안내">
          <MyPageCardItem title="앱 이용 가이드" description="컨디션과 목표, 기록 사용법을 다시 확인해요." onClick={() => navigate(ROUTES.GUIDE, { state: { returnTo: ROUTES.MY_PAGE } })} />
        </MyPageCard>
        <MyPageCard title="데이터 관리" >
          <MyPageCardItem title="전체 기록 초기화" description="기록과 과거 목표 이력을 삭제해요." onClick={handleResetRecords} />
          <MyPageCardItem title="회원 탈퇴" description="계정과 모든 개인 기록을 삭제해요." onClick={handleWithdraw} />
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
