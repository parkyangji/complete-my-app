// store/useAlertStore.ts
import { create } from 'zustand';

type AlertType = 'success' | 'error';

interface AlertState {
  isOpen: boolean;
  type: AlertType;
  message: string;
  showAlert: (alert: {
    type?: AlertType;
    message: string;
  }) => void;
  closeAlert: () => void;
}

export const useAlertStore = create<AlertState>((set) => ({
  isOpen: false,
  type: 'success',
  message: '',

  showAlert: ({ type = 'success', message }) =>
    set({
      isOpen: true,
      type,
      message,
    }),

  closeAlert: () =>
    set({
      isOpen: false,
      type: 'success',
      message: '',
    }),
}));