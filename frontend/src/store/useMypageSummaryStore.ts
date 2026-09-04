import { create } from "zustand"
import type { UserMyPageSummaryResponse } from "../api/types";

interface MypageSummaryStore {
  mypageSummary: UserMyPageSummaryResponse;
  getDayEndsAt: () => string;
  setDayEndsAt: (dayEndsAt: string) => void;
  setMypageSummary: (mypageSummary: UserMyPageSummaryResponse) => void;
  resetMypageSummary: () => void;
}

const initialState: UserMyPageSummaryResponse = {
  day_ends_at: "",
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
  setMypageSummary: (mypageSummary) => set({ mypageSummary }),
  resetMypageSummary: () => set({ mypageSummary: initialState }),
}));
