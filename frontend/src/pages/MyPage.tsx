import TitleHeader from "../components/TitleHeader"
import MyPageCard from "../components/user/MyPageCard"
import UserProfileSummary from "../components/user/UserProfileSummary"
import { useLoginStore } from "../store/useUserStore"

function MyPage() {
  const loginUser = useLoginStore((state) => state.user);
  const nickname = loginUser?.user.nickname ?? "테스터님";

  return (
    <>
      <TitleHeader title="내 정보" description="완벽한 하루를 만들어봐요!" />
      <section className="flex flex-1 flex-col gap-5 bg-[#f6f6f4] px-5 pb-5 pt-5">
        <MyPageCard title="사용자 기본 정보">
          <UserProfileSummary nickname={nickname} joinedAt="2026.02.01" />
        </MyPageCard>
        <MyPageCard title="앱 사용 방식 설정" isReady={false} />
        <MyPageCard title="데이터 관리" isReady={false} />
      </section>
    </>
  )
}

export default MyPage
