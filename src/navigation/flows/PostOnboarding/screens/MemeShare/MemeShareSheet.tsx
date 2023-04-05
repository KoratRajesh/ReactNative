import { Dimensions, View } from 'react-native';

import { BottomSheet, BottomSheetRef } from '@components';

import BottomSheetContent from './BottomSheetContent';
import { forwardRef } from 'react';
import { ShareSheetProps } from './types';

const MemeShareSheet = forwardRef<BottomSheetRef, ShareSheetProps>(
  (props: ShareSheetProps, ref) => {
    const windowHeight = Dimensions.get('window').height;
    const { meme } = props;
    if (meme) {
      return (
        <View>
          <BottomSheet ref={ref} maxHeight={windowHeight * 0.8}>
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
