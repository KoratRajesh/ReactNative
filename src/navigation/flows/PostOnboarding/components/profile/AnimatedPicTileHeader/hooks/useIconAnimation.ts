import { useEffect } from 'react';

const useIconAnimation = (
  isComplimented: boolean,
  expandIcon: () => void,
  collapseIcon: () => void
) => {
  useEffect(() => {
    if (isComplimented) return;
    let collapseTimeout: NodeJS.Timeout;

    const expandTimeout = setTimeout(() => {
      expandIcon();
      collapseTimeout = setTimeout(collapseIcon, 500);
    }, 550);

    return () => {
      clearTimeout(collapseTimeout);
      clearTimeout(expandTimeout);
    };
  }, [isComplimented, expandIcon, collapseIcon]);
};

export default useIconAnimation;
