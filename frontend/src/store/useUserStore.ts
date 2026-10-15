import { create } from 'zustand'
import type { LoginDataResponse } from '../api/types';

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

set 내부의 state를 쓰는 경우 (업데이트 중심)
get()을 써야만 하는 경우 (상태를 바꾸기 전에 미리 값을 확인해서 로직을 결정해야 하거나, 비동기 작업을 할 때 필수적입니다.)
  */

interface LoginState {
  user: LoginDataResponse | null; 
  isLoggedIn: boolean;
  setLogout : () => void;
  setLogin: (data: LoginDataResponse) => void;
}

/**
 * 1. 로그인 폼에서 로그인 성공시
 * 2. SNS 로그인 후 홈으로 리다이렉션될 때, 새로고침할 때 (최초 1회만 실행)
 */
export const useLoginStore = create<LoginState>((set) => ({
  user: null,
  isLoggedIn: false,
  setLogout: () => set({user: null, isLoggedIn : false}),
  setLogin: (data) => set({ user: data, isLoggedIn: true }),
}));
