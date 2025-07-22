import { useSyncExternalStore } from 'react';
import { toastStore } from './toastVisibilityStore';

export const useToastStore = () =>
  useSyncExternalStore(toastStore.subscribe, toastStore.getState);
