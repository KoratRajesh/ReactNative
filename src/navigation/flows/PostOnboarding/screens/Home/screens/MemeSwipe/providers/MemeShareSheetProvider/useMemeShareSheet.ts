import { useContext } from 'react';

import { MemeSheetPresenterContext } from './MemeShareSheetProvider';

const useMemeShareSheet = () => {
  const showSheet = useContext(MemeSheetPresenterContext);
  if (!showSheet) {
    throw new Error(
      'useMemeShareSheet hook must be used within a MemeShareSheetProvider subtree'
    );
  }

  return { showSheet };
};

export default useMemeShareSheet;
