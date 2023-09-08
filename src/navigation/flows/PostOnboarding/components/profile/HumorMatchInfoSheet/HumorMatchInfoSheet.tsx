import { forwardRef } from 'react';
import { View } from 'react-native';

import FastImage from 'react-native-fast-image';

import {
  BottomSheet,
  BottomSheetRef,
  OutlinedText,
  StyledText,
} from '@components';

import styles from './styles';

const HumorMatchInfoSheet = forwardRef<BottomSheetRef>((_, ref) => {
  return (
    <BottomSheet ref={ref}>
      <View style={styles.wrapper}>
        <OutlinedText shadowVariant="sm" variant="h3-pro">
          Humor score
        </OutlinedText>
        <View style={styles.contentWrapper}>
          <FastImage
            source={require('@images/common/humor-score-stamp.webp')}
            style={styles.stamp}
          />
          <StyledText style={styles.text} variant="b1-m">
            We at Schmooze match you with people who have a meme humor taste
            that closely resemble yours.
          </StyledText>
        </View>
      </View>
    </BottomSheet>
  );
});

export default HumorMatchInfoSheet;
