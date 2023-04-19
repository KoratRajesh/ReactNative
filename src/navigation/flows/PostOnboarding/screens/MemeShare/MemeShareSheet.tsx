import { View } from 'react-native';

import { BottomSheet, BottomSheetRef } from '@components';

import BottomSheetContent from './BottomSheetContent';
import { forwardRef } from 'react';
import { ShareSheetProps } from './types';
import { FooterComponent } from './components/FooterComponent';

const MemeShareSheet = forwardRef<BottomSheetRef, ShareSheetProps>(
  (props: ShareSheetProps, ref) => {
    const { meme } = props;
    if (meme) {
      return (
        <View>
          <BottomSheet
            ref={ref}
            footerComponent={(props) => <FooterComponent {...props} />}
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
