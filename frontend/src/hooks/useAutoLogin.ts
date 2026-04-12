import { login_api } from "../api/api";
import type { LoginRequest, LoginDataResponse } from "../api/types";
import { useLoginStore } from "../store/useUserStore";
import { useAPIRequest } from "./useAPIRequest";

function useAutoLogin() {
  const setLogin = useLoginStore((state) => state.setLogin);
  const { request: init_auto_login } = useAPIRequest<LoginDataResponse, LoginRequest>(
    (params) => login_api(params)
  );

  const runAutoLogin = async () => {
    const autologin = await init_auto_login({
      username: 'test',
      password: '1234',
    });
    if (autologin?.content) {
      setLogin(autologin.content);
    }
    return autologin;
  };

  // 객체로 리턴 - 구조 분해 할당을 통해 가져오므로, 컴포넌트에서 이 함수가 무엇인지 이름을 명확히 알 수 있습니다.
  // 배열은 "순서대로 줄게, 이름은 네가 정해" 라는 식이고, 객체는 "이름표 붙여놨으니, 필요한 이름으로 찾아가" 라는 식입니다.
  return { runAutoLogin };
}

export default useAutoLogin;