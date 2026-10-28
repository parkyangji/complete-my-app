import { create } from 'zustand';

interface ConfirmModalOptions {
  title: string;
  message?: string;
  confirmText?: string;
  cancelText?: string;
}

interface ModalState {
  isOpen: boolean;
  title: string;
  message: string;
  confirmText: string;
  cancelText: string;
  confirmModal: (options: ConfirmModalOptions) => Promise<boolean>;
  closeModal: () => void;
  confirmModalAction: () => void;
  resolveConfirm?: (isConfirmed: boolean) => void;
}

const initialModalState = {
  isOpen: false,
  title: '',
  message: '',
  confirmText: '확인',
  cancelText: '취소',
  resolveConfirm: undefined,
};

export const useModalStore = create<ModalState>((set, get) => ({
  ...initialModalState,

  confirmModal: ({ title, message = '', confirmText = '확인', cancelText = '취소' }) => {
    get().resolveConfirm?.(false);

    return new Promise((resolve) => {
      set({
        isOpen: true,
        title,
        message,
        confirmText,
        cancelText,
        resolveConfirm: resolve,
      });
    });
  },

  closeModal: () => {
    get().resolveConfirm?.(false);
    set(initialModalState);
  },

  confirmModalAction: () => {
    get().resolveConfirm?.(true);
    set(initialModalState);
  },
}));
