import assert from "node:assert/strict";
import { test } from "node:test";
import { shouldShowOnboarding } from "../src/utils/auth/onboarding.ts";

/**
 * 비로그인 사용자에게는 자동 가이드를 표시하지 않는다.
 */
test("비로그인 사용자는 자동 안내 대상이 아니다", () => {
  assert.equal(shouldShowOnboarding(null), false);
});

/**
 * 신규 계정이 가이드를 확인하기 전에는 자동 안내 대상으로 유지한다.
 */
test("미확인 신규 계정은 자동 안내 대상이다", () => {
  assert.equal(shouldShowOnboarding({ onboarding_seen_at: null }), true);
});

/**
 * 완료·건너뛰기 또는 기존 회원 제외 시각이 있는 계정은 자동 안내하지 않는다.
 */
test("확인 이력이 있는 계정은 재로그인해도 자동 안내 대상이 아니다", () => {
  assert.equal(shouldShowOnboarding({ onboarding_seen_at: "2026-12-30T00:00:00.000000Z" }), false);
});
