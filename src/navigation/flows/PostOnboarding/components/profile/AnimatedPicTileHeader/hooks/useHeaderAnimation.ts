import { ScrollContextProviderSetter } from '@navigation/flows/PostOnboarding/providers/ScrollHandlerProvider/types';
import { useEffect } from 'react';

const useHeaderAnimation = (
  isComplimented: boolean,
  collapseHeader: () => void,
  expandHeader: () => void,
  setOnScrollDragFn: ScrollContextProviderSetter
) => {
  useEffect(() => {
    if (!isComplimented) return;

    const headerTimeout = setTimeout(expandHeader, 200);

    if (setOnScrollDragFn) {
      setOnScrollDragFn({
        collapseHeader,
        expandHeader,
      });
    }

    return () => clearTimeout(headerTimeout);
  }, [isComplimented, expandHeader, setOnScrollDragFn, collapseHeader]);
};

export default useHeaderAnimation;
