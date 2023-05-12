import { createContext, RefObject, useRef } from 'react';

import { BottomSheetRef } from '@components';
import { MemeVibeBottomSheet } from '../../components';

import type { Props } from './types';

const MemeVibeSheetRefContext = createContext<RefObject<BottomSheetRef> | null>(
  null
);

const MemeVibeBottomSheetProvider = ({ children }: Props) => {
  const ref = useRef<BottomSheetRef>(null);

  return (
    <MemeVibeSheetRefContext.Provider value={ref}>
      {children}
      <MemeVibeBottomSheet ref={ref} />
    </MemeVibeSheetRefContext.Provider>
  );
};

export default MemeVibeBottomSheetProvider;
export { MemeVibeSheetRefContext };
