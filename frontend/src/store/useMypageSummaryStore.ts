import { create } from "zustand"
import type { UserMyPageSummaryResponse } from "../api/types";

interface MypageSummaryStore {
  mypageSummary: UserMyPageSummaryResponse;
  getDayEndsAt: () => string;
  setDayEndsAt: (dayEndsAt: string) => void;
  getProfileUrl: () => string | null;
  setProfileUrl: (url: string | null) => void;
  setMypageSummary: (mypageSummary: UserMyPageSummaryResponse) => void;
  resetMypageSummary: () => void;
}

const initialState: UserMyPageSummaryResponse = {
  day_ends_at: "",
  profile_url: null,
};

export const useMypageSummaryStore = create<MypageSummaryStore>((set, get) => ({
  mypageSummary: initialState,
  getDayEndsAt: (): string => {
    const mypageSummary = get().mypageSummary;
    return mypageSummary.day_ends_at;
  },
  setDayEndsAt: (dayEndsAt: string) => {
    set((state) => ({
      mypageSummary: {
        ...state.mypageSummary,
        day_ends_at: dayEndsAt,
      },
    }));
  },
  getProfileUrl: (): string | null => {
    const mypageSummary = get().mypageSummary;
    return mypageSummary.profile_url;
  },
  setProfileUrl: (url: string | null) => {
    set((state) => ({
      mypageSummary: {
        ...state.mypageSummary,
        profile_url: url,
      },
    }));
  },
  setMypageSummary: (mypageSummary) => set({ mypageSummary }),
  resetMypageSummary: () => set({ mypageSummary: initialState }),
}));
