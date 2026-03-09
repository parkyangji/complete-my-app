import { create } from 'zustand'
import type { LoginResult } from '../api/types';

/* create 함수의 콜백이 반환하는 객체에서의 속성은 상태(State)이고, 메소드는 액션(Action)이라고 부릅니다.
export const use이름Store = create((set, get) => {
  return {
    상태: 초깃값,
    액션: () => {
      const state = get()
      const { 상태 } = state
      set({
        상태: 상태 + 1
      })
    }
  }
})
  */

interface LoginState {
  user: LoginResult | null; 
  isLoggedIn: boolean;
  setLogout : () => void;
  setLogin: (data: LoginResult) => void;
}

export const useLoginStore = create<LoginState>((set) => ({
  user: null,
  isLoggedIn: false,
  setLogout: () => set({user: null, isLoggedIn : false}),
  setLogin: (data) => set({ user: data, isLoggedIn: true }),
}));
