export const BASE_PATH = import.meta.env.VITE_API_URL;
export const API_PATH = BASE_PATH + "/api";

export const ROUTES = {
  HOME: "/",
  RECORD: "/record",
  MY_PAGE: "/mypage",
  DEADLINE_SETTING: "/mypage/deadline-setting",
  PROFILE_EDIT: "/mypage/profile-edit",
  REGISTER: "/register",
  SETUP: "/setup",
  LOGIN: "/login",
  GUIDE: "/guide",
  ONBOARDING: "/onboarding",
  PRIVACY: "/privacy",
  TERMS: "/terms",
} as const;
