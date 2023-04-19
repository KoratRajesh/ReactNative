import { View } from 'react-native';

import { BottomSheet, BottomSheetRef } from '@components';

import BottomSheetContent from './BottomSheetContent';
import { forwardRef, useContext, useEffect } from 'react';
import { ShareSheetProps } from './types';
import { FooterComponent } from './components/FooterComponent';
import { MemeSheetContext } from './providers/ShareProvider';

const MemeShareSheet = forwardRef<BottomSheetRef, ShareSheetProps>(
  (props: ShareSheetProps, ref) => {
    const { meme } = props;
    const { setSelectedContacts, setType, setUrl, setMemeId } =
      useContext(MemeSheetContext);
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
            footerComponent={(props) => <FooterComponent {...props} />}
            onDismiss={() => setSelectedContacts([])}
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
