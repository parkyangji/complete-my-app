import { useRef, useState } from "react";
import { mark_onboarding_seen_api } from "../api/api";
import { useAlertStore } from "../store/useAlertStore";
import { useLoginStore } from "../store/useUserStore";
import { shouldShowOnboarding } from "../utils/auth/onboarding";
import { useAPIRequest } from "./useAPIRequest";

/**
 * 자동 안내 대상 여부와 가이드 완료·건너뛰기의 계정별 저장 처리를 제공한다.
 */
export function useOnboarding() {
  const login = useLoginStore((state) => state.user);
  const showAlert = useAlertStore((state) => state.showAlert);
  const { request: markSeen } = useAPIRequest(mark_onboarding_seen_api);
  const pending = useRef(false);
  const [isSaving, setIsSaving] = useState(false);

  /**
   * 서버 저장 성공 후에만 확인 상태를 갱신하며 실패하면 재시도할 수 있게 유지한다.
   */
  async function finishOnboarding(): Promise<boolean> {
    if (!login || pending.current) return false;
    pending.current = true;
    setIsSaving(true);

    try {
      const response = await markSeen();
      if (!response.success || !response.content) {
        showAlert({ type: "error", message: response.message || "가이드 확인을 저장하지 못했습니다. 다시 시도해주세요." });
        return false;
      }

      // 요청 도중 로그아웃하거나 계정을 바꿨으면 이전 계정의 응답을 적용하지 않는다.
      const current = useLoginStore.getState();
      if (current.user?.user.username !== login.user.username) return false;
      current.setLogin(response.content);
      return true;
    } catch {
      showAlert({ type: "error", message: "가이드 확인을 저장하지 못했습니다. 다시 시도해주세요." });
      return false;
    } finally {
      pending.current = false;
      setIsSaving(false);
    }
  }

  return {
    shouldShowOnboarding: shouldShowOnboarding(login?.user ?? null),
    isSaving,
    finishOnboarding,
  };
}
