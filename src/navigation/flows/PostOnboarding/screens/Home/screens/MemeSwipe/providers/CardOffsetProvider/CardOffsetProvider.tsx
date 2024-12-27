import { createContext, useMemo } from 'react';

import type { ContextData, Props } from './types';

const OffsetContext = createContext<ContextData | null>(null);

const CardOffsetProvider = ({
  children,
  offsetX,
  offsetY,
  doubleTapLottieScale,
  doubleTapOffsetY,
  doubleTapOpacity,
}: Props) => {
  const data: ContextData = useMemo(() => {
    return {
      offsetX,
      offsetY,
      doubleTapLottieScale,
      doubleTapOffsetY,
      doubleTapOpacity,
    };
  }, [
    offsetX,
    offsetY,
    doubleTapLottieScale,
    doubleTapOffsetY,
    doubleTapOpacity,
  ]);

  return (
    <OffsetContext.Provider value={data}>{children}</OffsetContext.Provider>
  );
};

export default CardOffsetProvider;
export { OffsetContext };
