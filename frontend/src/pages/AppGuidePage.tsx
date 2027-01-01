import { Navigate, useLocation, useNavigate } from "react-router";
import AppGuide from "../components/guide/AppGuide";
import { ROUTES } from "../constants/routes";
import { useOnboarding } from "../hooks/useOnboarding";
import { useLoginStore } from "../store/useUserStore";

type AppGuidePageProps = {
  mode: "onboarding" | "preview";
  isInitializing?: boolean;
};

/**
 * 공통 가이드 UI에 최초 안내 저장과 수동 미리보기의 닫기·이동 동작을 연결한다.
 */
export default function AppGuidePage({ mode, isInitializing = false }: AppGuidePageProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const login = useLoginStore((state) => state.user);
  const { shouldShowOnboarding, isSaving, finishOnboarding } = useOnboarding();

  /**
   * 미리보기를 연 로그인 화면이나 마이페이지로 돌아가며 확인 이력은 변경하지 않는다.
   */
  function closePreview() {
    const returnTo = location.state?.returnTo;
    navigate(returnTo === ROUTES.LOGIN || returnTo === ROUTES.MY_PAGE
      ? returnTo
      : login ? ROUTES.MY_PAGE : ROUTES.LOGIN, { replace: true });
  }

  /**
   * 확인 저장 후 가이드 기록을 홈으로 바꾸고 완료 시 목표 설정을 새 기록으로 추가한다.
   */
  async function finishGuide(destination: string) {
    if (await finishOnboarding()) {
      navigate(ROUTES.HOME, { replace: true });
      if (destination === ROUTES.SETUP) {
        navigate(ROUTES.SETUP);
      }
    }
  }

  if (mode === "onboarding") {
    if (isInitializing) return <div role="status" className="p-6">사용자 정보를 확인하고 있어요.</div>;
    if (!login) return <Navigate to={ROUTES.LOGIN} replace />;
    if (!shouldShowOnboarding) return <Navigate to={ROUTES.HOME} replace />;
  }

  return (
    <fieldset disabled={isSaving} aria-busy={isSaving} className="flex min-h-0 min-w-0 flex-1 flex-col border-0 p-0">
      <AppGuide
        mode={mode}
        onComplete={mode === "preview" ? closePreview : () => void finishGuide(ROUTES.SETUP)}
        onSkip={mode === "preview" ? closePreview : () => void finishGuide(ROUTES.HOME)}
      />
    </fieldset>
  );
}
