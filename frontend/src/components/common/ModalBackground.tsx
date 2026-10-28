import type { ReactNode } from 'react';

interface ModalBackgroundProps {
  isOpen: boolean;
  onClose: () => void;
  children: ReactNode;
}

function ModalBackground({
  isOpen = false,
  onClose,
  children,
}: ModalBackgroundProps) {
  if (!isOpen) return null;

  return (
    <div
      className="absolute inset-0 z-50 flex items-center justify-center bg-black/40 px-4"
      onClick={onClose}
    >
      <div onClick={(event) => event.stopPropagation()}>
        {children}
      </div>
    </div>
  );
}

export default ModalBackground;
