import { useContext } from 'react';

import { OffsetContext } from './CardOffsetProvider';

const useCardOffset = () => {
  const data = useContext(OffsetContext);
  if (!data) {
    throw new Error(
      'useCardOffset hook must be used within CardOffsetProvider sub-tree.'
    );
  }

  return data;
};

export default useCardOffset;
