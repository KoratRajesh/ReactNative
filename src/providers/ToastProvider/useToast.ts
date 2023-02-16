import { useContext } from 'react';

import { ToastQueueInsertHandlerContext } from './ToastProvider';

const useToast = () => {
  const showToast = useContext(ToastQueueInsertHandlerContext);
  if (!showToast) {
    throw new Error('useToast hook must be used inside ToastProvider');
  }

  return showToast;
};

export default useToast;
