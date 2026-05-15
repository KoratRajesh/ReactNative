import { createContext, useCallback, useRef, useState, useEffect } from 'react';

import { BottomSheetRef } from '@components';

import type { Props } from './types';
import { useQueryClient } from '@providers';
import { QueryKeyGenerator } from '@utils';
import { VideoPlayQueryData } from '@hooks/useVideoPlayQuery';

type ShareableItem = {
  id: number;
  type: 'image' | 'video';
  shareUrl: string;
  screen: string;
  flow: 'ugc' | 'post';
  shareThumbnailUrl: string;
};

const MemeSheetPresenterContext = createContext<
  ((meme: ShareableItem) => void) | null
>(null);

const MemeShareSheetProvider = ({ SheetComponent, children }: Props) => {
  const bottomSheetRef = useRef<BottomSheetRef>(null);

  const queryClient = useQueryClient();
  const [sharedMeme, setSharedMeme] = useState<ShareableItem | null>(null);
  const dismissTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (dismissTimerRef.current) clearTimeout(dismissTimerRef.current);
    };
  }, []);

  const resetDataAndDismissSheet = useCallback(() => {
    if (dismissTimerRef.current) clearTimeout(dismissTimerRef.current);
    dismissTimerRef.current = setTimeout(() => setSharedMeme(null), 50);
    queryClient.setQueryData(
      QueryKeyGenerator.MemeVideoPlay(),
      (prev: VideoPlayQueryData) => {
        return {
          ...prev,
          playVideo: true,
        };
      }
    );
  }, [queryClient]);
  const setDataAndShowSheet = useCallback(
    (meme: ShareableItem) => {
      if (dismissTimerRef.current) {
        clearTimeout(dismissTimerRef.current);
        dismissTimerRef.current = null;
      }
      setSharedMeme(meme);
      bottomSheetRef.current?.present();
      queryClient.setQueryData(QueryKeyGenerator.MemeVideoPlay(), () => {
        return {
          playVideo: false,
        };
      });
    },
    [queryClient]
  );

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
