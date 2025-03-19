import { createContext, useMemo } from 'react';

import type { ContextData, Props } from './types';

const OffsetContext = createContext<ContextData | null>(null);

const CardOffsetProvider = ({
  children,
  offsetX,
  offsetY,
  doubleTapOffsetY,
  doubleTapOpacity,
  isInsideSwipUp,
}: Props) => {
  const data: ContextData = useMemo(() => {
    return {
      offsetX,
      offsetY,
      doubleTapOffsetY,
      doubleTapOpacity,
      isInsideSwipUp,
    };
  }, [offsetX, offsetY, doubleTapOffsetY, doubleTapOpacity, isInsideSwipUp]);

  return (
    <OffsetContext.Provider value={data}>{children}</OffsetContext.Provider>
  );
};

export default CardOffsetProvider;
export { OffsetContext };
