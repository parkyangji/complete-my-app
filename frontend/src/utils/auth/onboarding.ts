import type { UserResponse } from "../../api/types";

/**
 * 로그인한 계정에 가이드 확인 이력이 없을 때 자동 안내 대상으로 판단한다.
 */
export function shouldShowOnboarding(user: Pick<UserResponse, "onboarding_seen_at"> | null): boolean {
  return user !== null && user.onboarding_seen_at === null;
}
