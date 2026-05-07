import { Outlet, useLocation } from 'react-router'
import { useEffect, useLayoutEffect, useRef } from 'react'
import { connect_cores_test_api, get_csrf_token_api } from '../api/api';
import { useAPIRequest } from '../hooks/useAPIRequest';
// import { useLoginStore } from '../store/useUserStore';
// import useAutoLogin from '../hooks/useAutoLogin';
import Nav from '../components/Nav';

interface LayoutProps {
  isNavVisible: boolean;
}

function Layout({ isNavVisible = true }: LayoutProps) {
  const location = useLocation();
  const mainRef = useRef<HTMLElement | null>(null);
  // const isLoggedIn = useLoginStore((state) => state.isLoggedIn);
  const { request: token } = useAPIRequest<void>(() => get_csrf_token_api());
  const { request: cors } = useAPIRequest<void>(() => connect_cores_test_api());
  // const { runAutoLogin } = useAutoLogin();

  useLayoutEffect(() => {
    mainRef.current?.scrollTo({ top: 0, left: 0 });
  }, [location.pathname]);

  useEffect(()=>{
    const loadData = async () => {
      const corsResult = await cors();
      const tokenResult = await token();
      // if (!isLoggedIn) await runAutoLogin();
      console.log(corsResult);
      console.log(tokenResult);
    };
    loadData();
  }, []);

  return (
    <div className='mx-auto flex h-dvh min-h-0 w-full max-w-md flex-col overflow-hidden'>
      <main ref={mainRef} className='min-h-0 flex-1 overflow-y-auto overscroll-contain overflow-x-hidden'>
        <div className="flex min-h-full flex-col">
          <Outlet/>
        </div>
      </main>
      {isNavVisible && <Nav />}
    </div>
  )
}

export default Layout
