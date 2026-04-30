import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faHouse } from '@fortawesome/free-solid-svg-icons/faHouse';
import { faFlag } from '@fortawesome/free-regular-svg-icons/faFlag';
import { faCircleUser, faSquareCheck } from '@fortawesome/free-regular-svg-icons';
import type { MouseEvent } from 'react';
import { Link } from 'react-router';
import useRequireLogin from '../hooks/useRequireLogin';
// import { LogOutAPI } from '../api/api';
// import { useAPIRequest } from '../hooks/useAPIRequest';

function Nav() {
  const requireLogin = useRequireLogin();
  // const setLogout = useLoginStore((state) => state.setLogout);
  // const { request: logout } = useAPIRequest<void>(() => LogOutAPI());
  // async function logOutFn(e : React.MouseEvent<HTMLButtonElement>) {
  //   e.preventDefault();
  //   const response = await logout();
  //   if (response.success) {
  //     // localStorage.removeItem('token');
  //     setLogout();
  //   }
  // }

  const handleProtectedMove = (e: MouseEvent<HTMLElement>) => {
    if (requireLogin()) {
      return;
    }
    e.preventDefault();
  };

  return (
      <nav className='shrink-0 border-t border-[#d9d9d9] bg-white py-3'>
        <div className='grid grid-cols-4 gap-3 align-items-center'>
          {/* 홈으로 */}
          <Link to='/' className='flex flex-col items-center gap-2 text-[#1d62f0]'>
            <FontAwesomeIcon icon={faHouse} className='text-[1.2rem]' />
            <span className='text-[0.625rem]'>홈</span>
          </Link>
          
          {/* 목표 설정 */}
          <Link
            to='/setup'
            onClick={(e) => handleProtectedMove(e)}
            className='flex flex-col items-center gap-2 text-[#A1A1A1]'
          >
            <FontAwesomeIcon icon={faFlag} className='text-[1.2rem]' />
            <span className='text-[0.625rem]'>목표 설정</span>
          </Link>

          {/* 기록 내역 */}
          <Link
            to='/record'
            onClick={(e) => handleProtectedMove(e)}
            className='flex flex-col items-center gap-2 text-[#A1A1A1]'
          >
            <FontAwesomeIcon icon={faSquareCheck} className='text-[1.2rem]' />
            <span className='text-[0.625rem]'>기록 내역</span>
          </Link>

          {/* 내 정보 */}
          <Link
            to='/mypage'
            onClick={(e) => handleProtectedMove(e)}
            className='flex flex-col items-center gap-2 text-[#A1A1A1]'
          >
            <FontAwesomeIcon icon={faCircleUser} className='text-[1.2rem]' />
            <span className='text-[0.625rem]'>내 정보</span>
          </Link>
        </div>
      </nav>
  )
}

export default Nav
