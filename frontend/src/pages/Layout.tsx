import { Link, Outlet } from 'react-router'
import { useEffect } from 'react'
import { connect_cores_test_api, get_csrf_token_api, LogOutAPI } from '../api/api';
import { useAPIRequest } from '../hooks/useAPIRequest';
import { useLoginStore } from '../store/useUserStore';
import useAutoLogin from '../hooks/useAutoLogin';

function Layout() {
  const { request: token } = useAPIRequest<void>(() => get_csrf_token_api());
  const { request: cors } = useAPIRequest<void>(() => connect_cores_test_api());
  const { runAutoLogin } = useAutoLogin();

  const isLoggedIn = useLoginStore((state) => state.isLoggedIn);
  const setLogout = useLoginStore((state) => state.setLogout);
  
  const { request: logout } = useAPIRequest<void>(() => LogOutAPI());
  async function logOutFn(e : React.MouseEvent<HTMLButtonElement>) {
    e.preventDefault();
    const response = await logout();
    if (response.success) {
      // localStorage.removeItem('token');
      setLogout();
    }
  }

  useEffect(()=>{
    const loadData = async () => {
      const corsResult = await cors();
      const tokenResult = await token();
      if (!isLoggedIn) await runAutoLogin();
      console.log(corsResult);
      console.log(tokenResult);
    };
    loadData();
  }, []);

  return (
    <div className='flex flex-col w-full max-w-sm mx-auto min-h-screen'>
      {/* 컨텐츠 */}
      <main className='flex-1 flex items-center justify-center'>
        <Outlet/>
      </main>
      {/* 네비 */}
      <div className='flex items-center px-4'>
        <nav>
          <Link to='/'>홈</Link>
          {isLoggedIn ? <button className="logout" onClick={logOutFn}>로그아웃</button> : <Link to='/login'>로그인</Link>}
          {isLoggedIn && <Link to='/setup'>목표설정</Link> }
        </nav>
      </div>
    </div>
  )
}

export default Layout