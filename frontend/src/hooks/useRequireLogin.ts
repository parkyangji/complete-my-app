import { useLoginStore } from '../store/useUserStore';

function useRequireLogin() {
  const isLoggedIn = useLoginStore((state) => state.isLoggedIn);

  const requireLogin = () => {
    if (isLoggedIn) {
      return true;
    }

    alert('로그인이 필요합니다.');
    return false;
  };

  return requireLogin;
}

export default useRequireLogin;
