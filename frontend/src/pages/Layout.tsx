import { Outlet, useLocation } from 'react-router'
import { useLayoutEffect, useRef } from 'react'
// import { useEffect, useLayoutEffect, useRef } from 'react'
// import { connect_cores_test_api, get_csrf_token_api } from '../api/api';
// import { useAPIRequest } from '../hooks/useAPIRequest';
// import { useLoginStore } from '../store/useUserStore';
// import useAutoLogin from '../hooks/useAutoLogin';
import Nav from '../components/Nav';
import AlertPopup from '../components/common/AlertPopup';
import ModalPopup from '../components/common/ModalPopup';
import { useModalStore } from '../store/useModalStore';

interface LayoutProps {
  isNavVisible: boolean;
}

/**
 * 화면의 가용 높이와 안전 영역을 유지하며 내비게이션·알림과 하위 페이지를 배치한다.
 */
function Layout({ isNavVisible = true }: LayoutProps) {
  const location = useLocation();
  const mainRef = useRef<HTMLElement | null>(null);
  // const isLoggedIn = useLoginStore((state) => state.isLoggedIn);
  // const { request: token } = useAPIRequest<void>(get_csrf_token_api);
  // const { request: cors } = useAPIRequest<void>(connect_cores_test_api);
  // const { runAutoLogin } = useAutoLogin();

  // 페이지 이동 시 스크롤 위치를 맨 위로 초기화하기 위해 useLayoutEffect를 사용하여 location.pathname이 변경될 때마다 mainRef.current.scrollTo를 호출하도록 함.
  useLayoutEffect(() => {
    mainRef.current?.scrollTo({ top: 0, left: 0 });
  }, [location.pathname]);

  // 컴포넌트 렌더링 → DOM 변경 → useLayoutEffect → 화면 표시
  useLayoutEffect(() => {
    const { isAwait, closeModal } = useModalStore.getState();
    if (isAwait) {
      closeModal();
    }
  }, [location.key]);

  // 앱 최초 실행 1회시 실행되는 로직은 useEffect 사용으로 적절치 않다. App.tsx에서 호출하도록 변경함.
  // useEffect(()=>{
  //   const loadData = async () => {
  //     await runAutoLogin();
  //   };
  //   loadData();
  // }, []);

  return (
    <div className='relative mx-auto flex h-dvh min-h-0 w-full max-w-md flex-col overflow-hidden pt-[env(safe-area-inset-top,0px)] pb-[env(safe-area-inset-bottom,0px)]'>
      <main ref={mainRef} className='mx-auto flex flex-1 min-h-0 w-full max-w-md flex-col overflow-hidden'>
        <div className="flex h-full min-h-0 flex-col">
          <Outlet/>
        </div>
      </main>
      {isNavVisible && <Nav />}
      <AlertPopup />
      <ModalPopup />
    </div>
  )
}

export default Layout
