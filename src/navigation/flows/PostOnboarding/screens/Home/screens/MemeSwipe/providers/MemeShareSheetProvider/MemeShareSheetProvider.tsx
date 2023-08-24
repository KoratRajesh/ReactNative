import { createContext, useCallback, useRef, useState } from 'react';

import { BottomSheetRef } from '@components';

import type { Props } from './types';

type ShareableItem = {
  id: number;
  type: 'image' | 'video';
  shareUrl: string;
  screen: string;
};

const MemeSheetPresenterContext = createContext<
  ((meme: ShareableItem) => void) | null
>(null);

const MemeShareSheetProvider = ({ SheetComponent, children }: Props) => {
  const bottomSheetRef = useRef<BottomSheetRef>(null);

  const [sharedMeme, setSharedMeme] = useState<ShareableItem | null>(null);
  const resetDataAndDismissSheet = useCallback(() => {
    bottomSheetRef.current?.dismiss();
    setTimeout(() => setSharedMeme(null), 500);
  }, []);
  const setDataAndShowSheet = useCallback((meme: ShareableItem) => {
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
