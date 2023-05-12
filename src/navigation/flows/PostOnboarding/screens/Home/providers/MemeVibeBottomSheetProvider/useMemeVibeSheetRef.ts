import { useContext } from 'react';

import { MemeVibeSheetRefContext } from './MemeVibeBottomSheetProvider';

const useMemeVibeSheetRef = () => {
  const memeVibeSheetRef = useContext(MemeVibeSheetRefContext);
  return memeVibeSheetRef;
};

export default useMemeVibeSheetRef;
