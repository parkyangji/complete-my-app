import { Navigate, Outlet } from "react-router";
import { ROUTES } from "../../constants/routes";
import { useLoginStore } from "../../store/useUserStore";
import { shouldShowOnboarding } from "../../utils/auth/onboarding";

/**
 * 초기 조회가 끝난 신규 계정은 서비스 화면 진입 전에 이용 가이드로 안내한다.
 */
export default function OnboardingGate({ isInitializing }: { isInitializing: boolean }) {
  const login = useLoginStore((state) => state.user);

  if (!isInitializing && shouldShowOnboarding(login?.user ?? null)) {
    return <Navigate to={ROUTES.ONBOARDING} replace />;
  }

  return <Outlet />;
}
