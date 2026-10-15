import { useAlertStore } from '../store/useAlertStore';
import { useLoginStore } from '../store/useUserStore';

function useRequireLogin() {
  const isLoggedIn = useLoginStore((state) => state.isLoggedIn);
  const showAlert = useAlertStore((state) => state.showAlert);

  const requireLogin = () => {
    if (isLoggedIn) {
      return true;
    }

    // alert('로그인이 필요합니다.');
    showAlert({
      type: 'error',
      message: '로그인이 필요합니다.',
    });
    return false;
  };

  return requireLogin;
}

export default useRequireLogin;
