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
    <>
      <header>
        <nav>
          <Link to='/'>홈</Link>
          <Link to='/login'>로그인</Link>
          <Link to='/register'>회원가입</Link>
        </nav>
      </header>

      <main>
        <Outlet/>
      </main>
    </>
  )
}

export default Layout