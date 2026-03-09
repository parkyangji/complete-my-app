import { Link, Outlet } from 'react-router'
import { useEffect } from 'react'
import { connect_cores_test_api, get_csrf_token_api } from '../api/api';
import { useAPIRequest } from '../hooks/useAPIRequest';


function Layout() {
  const { request: token } = useAPIRequest<void>(() => get_csrf_token_api());
  const { request: cors } = useAPIRequest<void>(() => connect_cores_test_api());

  useEffect(()=>{
    const loadData = async () => {
      const corsResult = await cors();
      const tokenResult = await token();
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
          <Link to='/login'>로그인</Link>
        </nav>
      </div>
    </div>
  )
}

export default Layout