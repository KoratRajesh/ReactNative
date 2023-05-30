import { View } from 'react-native';

import { BottomSheet, BottomSheetRef } from '@components';

import BottomSheetContent from './BottomSheetContent';
import { forwardRef, useContext, useEffect } from 'react';
import { ShareSheetProps } from './types';
import { FooterComponent } from './components/FooterComponent';
import { MemeSheetContext } from './providers/ShareProvider';
import { useBottomSheetBackHandler } from '@hooks';

const MemeShareSheet = forwardRef<BottomSheetRef, ShareSheetProps>(
  (props: ShareSheetProps, ref) => {
    const { meme, onDismissSheet } = props;
    const {
      selectedContacts,
      selectedChatrooms,
      setSelectedContacts,
      setType,
      setUrl,
      setMemeId,
      setSelectedChatrooms,
      bottomSheetRef,
    } = useContext(MemeSheetContext);
    const handleSheetPositionChange = useBottomSheetBackHandler(bottomSheetRef);
    useEffect(() => {
      if (meme) {
        const { type, shareUrl, id } = meme;
        setType(type);
        setUrl(shareUrl);
        setMemeId(id.toString());
      }
    }, [meme, setType, setUrl, setMemeId]);
    if (meme) {
      return (
        <View>
          <BottomSheet
            ref={ref}
            backdropOpacity={0.8}
            footerComponent={
              selectedContacts.length > 0 || selectedChatrooms.length > 0
                ? (props) => <FooterComponent {...props} />
                : () => <View />
            }
            onChange={handleSheetPositionChange}
            onDismiss={() => {
              setSelectedContacts([]);
              setSelectedChatrooms([]);
              onDismissSheet();
            }}
          >
            {<BottomSheetContent type={meme.type} url={meme.shareUrl} />}
          </BottomSheet>
        </View>
      );
    } else {
      return <View />;
    }
  }
);

export default MemeShareSheet;
