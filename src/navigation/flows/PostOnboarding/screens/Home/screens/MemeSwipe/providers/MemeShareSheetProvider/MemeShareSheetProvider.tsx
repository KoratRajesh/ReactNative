import { createContext, useCallback, useRef, useState } from 'react';

import { BottomSheetRef } from '@components';

import type { Props } from './types';
import type { MemeSwipeableItem, Bookmark } from '@types';

type MemeOrBookMark = MemeSwipeableItem | Bookmark;

const MemeSheetPresenterContext = createContext<
  ((meme: MemeOrBookMark) => void) | null
>(null);

const MemeShareSheetProvider = ({ SheetComponent, children }: Props) => {
  const bottomSheetRef = useRef<BottomSheetRef>(null);

  const [sharedMeme, setSharedMeme] = useState<MemeOrBookMark | null>(null);
  const resetDataAndDismissSheet = useCallback(() => {
    bottomSheetRef.current?.dismiss();
    setTimeout(() => setSharedMeme(null), 500);
  }, []);
  const setDataAndShowSheet = useCallback((meme: MemeOrBookMark) => {
    setSharedMeme(meme);
    bottomSheetRef.current?.present();
  }, []);

  return (
    <MemeSheetPresenterContext.Provider value={setDataAndShowSheet}>
      {children}
      <SheetComponent
        ref={bottomSheetRef}
        data={sharedMeme}
        onDismiss={resetDataAndDismissSheet}
      />
    </MemeSheetPresenterContext.Provider>
  );
};

export default MemeShareSheetProvider;
export { MemeSheetPresenterContext };
