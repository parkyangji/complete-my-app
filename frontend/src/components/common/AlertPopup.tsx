import { faCheck, faXmark } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { useEffect, useState } from 'react';
import { useAlertStore } from '../../store/useAlertStore';

function AlertPopup() {
  const { isOpen, type, message, closeAlert } = useAlertStore();
  const [isAnimating, setIsAnimating] = useState(false); // isAnimating을 둔 이유는 isOpen과 별개로 애니메이션 class를 잠깐 제거했다가 다시 붙이기 위한 스위치가 필요하기 때문

  // 연속해서 알럿이 발생했을 때 애니메이션이 끝나기 전에 새로운 알럿이 발생하면, 기존 알럿의 애니메이션이 끝나고 새로운 알럿이 나타나는 것이 아니라, 기존 알럿이 사라지면서 새로운 알럿이 나타나도록 구현해야 함.
  useEffect(() => {
    let animationFrameId: number | null = null;

    const restartAnimation = () => {
      if (animationFrameId !== null) {
        cancelAnimationFrame(animationFrameId);
      }

      setIsAnimating(false);
      animationFrameId = requestAnimationFrame(() => {
        setIsAnimating(true);
      });
    };

    const subscribe = useAlertStore.subscribe((state) => {
      if (state.isOpen) {
        restartAnimation();
        return;
      }
      setIsAnimating(false);
    });

    if (useAlertStore.getState().isOpen) {
      restartAnimation();
    }

    return () => {
      if (animationFrameId !== null) {
        cancelAnimationFrame(animationFrameId);
      }
      subscribe(); // 최초에는 false 상태에서 구독 먼저 함.
    };
  }, []); // Zustand store를 한 번 구독해두는 초기화 로직

  const animationClass = isOpen && isAnimating ? 'animate-[alert-slide_2s_ease-in-out_forwards]' : '';
  return (
      <div className={`w-max max-w-80 px-5 py-3.5 invisible absolute left-1/2 -translate-x-1/2 bg-black rounded-2xl inline-flex justify-start items-center gap-3.5 ${animationClass}`} onAnimationEnd={closeAlert}>
        <div className={`flex size-5 shrink-0 items-center justify-center rounded-full ${type === 'success' ? 'bg-brand' : 'bg-warning'} text-white`}>
            <FontAwesomeIcon icon={faCheck} className="text-[10px]" />
          </div>
        <div className="min-w-0 flex-1 inline-flex flex-col justify-start items-start gap-[5px] text-white text-description font-semibold break-keep wrap-break-word">
          {message}
        </div>
        <button
            type="button"
            onClick={closeAlert}
            className="shrink-0 text-gray-300"
          >
            <FontAwesomeIcon icon={faXmark} className="text-small" />
          </button>
      </div>
  );
}

export default AlertPopup;
