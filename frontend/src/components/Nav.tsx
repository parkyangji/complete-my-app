import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faHouse } from '@fortawesome/free-solid-svg-icons/faHouse';
import { faFlag } from '@fortawesome/free-regular-svg-icons/faFlag';
import { faCircleUser, faSquareCheck } from '@fortawesome/free-regular-svg-icons';
import type { MouseEvent } from 'react';
import { NavLink } from 'react-router';
import useRequireLogin from '../hooks/useRequireLogin';
import { useConfirmGoalSetupMove } from '../hooks/useConfirmGoalSetup';
import { ROUTES } from '../constants/routes';

function Nav() {
  const requireLogin = useRequireLogin();
  const confirmGoalSetupMove = useConfirmGoalSetupMove();
  
  const handleNavMove = (e: MouseEvent<HTMLElement>) => {
    if (requireLogin()) {
      return;
    }
    e.preventDefault();
  };
  const handleSetupMove = (e: MouseEvent<HTMLElement>) => {
    if (confirmGoalSetupMove()) {
      return;
    }
    e.preventDefault();
  };
  const getActiveNav = (isActive: boolean) => (isActive ? 'text-brand' : 'text-grey');
  const getNavClassName = (isActive: boolean) => `flex flex-col items-center gap-2 ${getActiveNav(isActive)}`;

  // NavLink 컴포넌트는 isActive를 통해 현재 경로와 일치하는지 확인할 수 있음, Link 컴포넌트는 isActive를 제공하지 않음. NavLink의 className은 isActive는 NavLink가 className 함수에 넣어주는 값.
  return (
      <nav className='shrink-0 border-t border-[#d9d9d9] bg-white py-3'>
        <h2 className='sr-only'>하단 네비게이션</h2>
        <div className='grid grid-cols-4 gap-3 align-items-center'>
          {/* 홈으로 */}
          <NavLink to={ROUTES.HOME} className={({ isActive }) => getNavClassName(isActive)}>
            <FontAwesomeIcon icon={faHouse} className='text-[1.2rem]' />
            <span className='text-[0.625rem]'>홈</span>
          </NavLink>
          
          {/* 목표 설정 */}
          <NavLink
            to={ROUTES.SETUP}
            onClick={(e) => handleSetupMove(e)}
            className={({ isActive }) => getNavClassName(isActive)}
          >
            <FontAwesomeIcon icon={faFlag} className='text-[1.2rem]' />
            <span className='text-[0.625rem]'>목표 설정</span>
          </NavLink>

          {/* 기록 내역 */}
          <NavLink
            to={ROUTES.RECORD}
            onClick={(e) => handleNavMove(e)}
            className={({ isActive }) => getNavClassName(isActive)}
          >
            <FontAwesomeIcon icon={faSquareCheck} className='text-[1.2rem]' />
            <span className='text-[0.625rem]'>기록 내역</span>
          </NavLink>

          {/* 내 정보 */}
          <NavLink
            to={ROUTES.MY_PAGE}
            onClick={(e) => handleNavMove(e)}
            className={({ isActive }) => getNavClassName(isActive)}
          >
            <FontAwesomeIcon icon={faCircleUser} className='text-[1.2rem]' />
            <span className='text-[0.625rem]'>내 정보</span>
          </NavLink>
        </div>
      </nav>
  )
}

export default Nav
