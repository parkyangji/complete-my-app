import { Outlet } from 'react-router'
import { useEffect } from 'react'
import { connect_cores_test_api, get_csrf_token_api } from '../api/api';
import { useAPIRequest } from '../hooks/useAPIRequest';
// import { useLoginStore } from '../store/useUserStore';
// import useAutoLogin from '../hooks/useAutoLogin';
import Nav from '../components/Nav';

interface LayoutProps {
  isNavVisible: boolean;
}

function Layout({ isNavVisible = true }: LayoutProps) {
  // const isLoggedIn = useLoginStore((state) => state.isLoggedIn);
  const { request: token } = useAPIRequest<void>(() => get_csrf_token_api());
  const { request: cors } = useAPIRequest<void>(() => connect_cores_test_api());
  // const { runAutoLogin } = useAutoLogin();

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
    <div className='mx-auto max-w-md flex h-screen min-h-screen w-full flex-col overflow-hidden'>
      <main className='min-h-0 flex-1 overflow-y-auto overscroll-contain overflow-x-hidden'>
        <div className="flex min-h-full flex-col">
          <Outlet/>
        </div>
      </main>
      {isNavVisible && <Nav />}
    </div>
  )
}

export default Layout
