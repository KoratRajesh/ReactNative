import { ScrollContextProviderSetter } from '@navigation/flows/PostOnboarding/providers/ScrollHandlerProvider/types';
import { useEffect } from 'react';

const useHeaderAnimation = (
  isComplimented: boolean,
  collapseHeader: () => void,
  expandHeader: () => void,
  setOnScrollDragFn: ScrollContextProviderSetter,
  variant: 'blue' | 'green'
) => {
  const extraTime = variant === 'blue' ? 0 : 500;
  useEffect(() => {
    if (!isComplimented) return;

    const headerTimeout = setTimeout(expandHeader, 200 + extraTime);

    if (setOnScrollDragFn) {
      setOnScrollDragFn({
        collapseHeader,
        expandHeader,
      });
    }

    return () => clearTimeout(headerTimeout);
  }, [
    collapseHeader,
    expandHeader,
    extraTime,
    isComplimented,
    setOnScrollDragFn,
  ]);
};

export default useHeaderAnimation;
