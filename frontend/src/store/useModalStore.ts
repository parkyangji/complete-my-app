import { create } from 'zustand';

interface ConfirmModalOptions {
  title: string;
  message?: string;
  confirmText?: string;
  cancelText?: string;
  isDestructive?: boolean;
  isAwait?: boolean;
}

interface ModalState {
  isOpen: boolean;
  title: string;
  message: string;
  confirmText: string;
  cancelText: string;
  isDestructive: boolean;
  isAwait: boolean;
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
  isDestructive: false,
  isAwait: false,
  resolveConfirm: undefined,
};

export const useModalStore = create<ModalState>((set, get) => ({
  ...initialModalState,

  confirmModal: ({ title, message = '', confirmText = '확인', cancelText = '취소', isDestructive = false, isAwait = false }) => {
    get().resolveConfirm?.(false);

    return new Promise((resolve) => {
      set({
        isOpen: true,
        title,
        message,
        confirmText,
        cancelText,
        isDestructive,
        isAwait: false,
        resolveConfirm: (isConfirmed) => {
          if (isConfirmed && isAwait) {
            set({ isAwait: true, resolveConfirm: undefined });
          } else {
            set(initialModalState);
          }
          resolve(isConfirmed);
        },
      });
    });
  },

  closeModal: () => {
    get().resolveConfirm?.(false);
    set(initialModalState);
  },

  confirmModalAction: () => {
    get().resolveConfirm?.(true);
  },
}));
