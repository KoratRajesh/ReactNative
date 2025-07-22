import { createStore } from 'zustand/vanilla';

type ToastCallback = () => void;

type ToastStore = {
  isScreenOpen: boolean;
  activeToast: ToastCallback | null;
  pendingToasts: ToastCallback[];
  setScreenOpen: (open: boolean) => void;
  showToastOrQueue: (toast: ToastCallback) => void;
  showNextToastIfAvailable: () => void;
  onToastDismissed: () => void;
};

export const toastStore = createStore<ToastStore>((set, get) => ({
  isScreenOpen: false,
  activeToast: null,
  pendingToasts: [],

  setScreenOpen: (open) => {
    set({ isScreenOpen: open });
    const { activeToast } = get();
    if (!open && !activeToast) {
      get().showNextToastIfAvailable();
    }
  },

  showToastOrQueue: (toast) => {
    const { isScreenOpen, activeToast } = get();

    if (isScreenOpen || activeToast) {
      console.log('==> Queuing toast (screen open or active running)');
      set((state) => ({
        pendingToasts: [...state.pendingToasts, toast],
      }));
    } else {
      console.log('==> Showing toast immediately');
      set({ activeToast: toast });
      toast();
    }
  },

  showNextToastIfAvailable: () => {
    const { isScreenOpen, activeToast, pendingToasts } = get();

    if (isScreenOpen || activeToast || pendingToasts.length === 0) {
      console.log('==> Skipped show (screen open / active / empty queue)');
      return;
    }

    const [nextToast, ...rest] = pendingToasts;

    console.log('==> Showing next toast. Remaining in queue:', rest.length);
    set({
      activeToast: nextToast,
      pendingToasts: rest,
    });

    if (typeof requestAnimationFrame !== 'undefined') {
      requestAnimationFrame(() => nextToast());
    } else {
      setTimeout(() => nextToast(), 100);
    }
  },

  onToastDismissed: () => {
    console.log('==> Toast dismissed');
    set({ activeToast: null });
    get().showNextToastIfAvailable();
  },
}));
