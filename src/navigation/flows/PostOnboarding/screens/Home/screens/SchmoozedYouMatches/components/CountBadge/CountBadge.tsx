import { useRef } from 'react';
import { Pressable, View } from 'react-native';
import FastImage from 'react-native-fast-image';
import { BottomSheet, BottomSheetRef, InfoIcon, StyledText } from '@components';

import styles from './styles';
import { colors, dimensions } from '@foundation';

import type { Props } from './types';
import { AnalyticsManager, EventEnum } from '@managers';

const CountBadge = ({ count }: Props) => {
  const bottomSheetRef = useRef<BottomSheetRef>(null);
  const openBottomSheet = () => {
    AnalyticsManager.logEvent({
      eventName: 'Count badge click',
      eventType: EventEnum.SchmoozedYouScreen,
      properties: { count },
    });
    if (bottomSheetRef.current) {
      bottomSheetRef.current.present();
    }
  };

  return (
    <>
      <Pressable style={styles.wrapper} onPress={openBottomSheet}>
        <StyledText variant="b2-m">
          {count <= 12 ? count : '12+'} {count != 1 ? 'people' : 'person'} liked
          you
        </StyledText>
        <View style={styles.iconWrapper}>
          <InfoIcon color={colors.primary.yaleBlue} size={dimensions[3]} />
        </View>
      </Pressable>
      <BottomSheet ref={bottomSheetRef}>
        <View style={styles.bottomSheetContent}>
          <FastImage
            source={require('@images/schmoozed-you-matches-screen/schmooze_spikes.webp')}
            style={styles.schmoozedYouBadge}
          />
          <View style={styles.bottomSheetTextWrapper}>
            <StyledText style={styles.bottomSheetDescription} variant="b1-m">
              New Schmoozes are in, Schmooze them back to connect instantly
            </StyledText>
          </View>
        </View>
      </BottomSheet>
    </>
  );
};

export default CountBadge;
