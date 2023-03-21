import { useRef } from 'react';
import { Image, Pressable, View } from 'react-native';

import { BottomSheet, BottomSheetRef, InfoIcon, StyledText } from '@components';

import styles from './styles';
import { colors, dimensions } from '@foundation';

const SchmoozedYouTag = () => {
  const bottomSheetRef = useRef<BottomSheetRef>(null);
  const openBottomSheet = () => {
    if (bottomSheetRef.current) {
      bottomSheetRef.current.present();
    }
  };

  return (
    <>
      <Pressable style={styles.wrapper} onPress={openBottomSheet}>
        <Image
          source={require('@images/common/schmooze.webp')}
          style={styles.schmoozeIcon}
        />
        <StyledText variant="b2-m">Schmoozed You</StyledText>
        <View style={styles.infoIconWrapper}>
          <InfoIcon color={colors.black} size={dimensions[3]} />
        </View>
      </Pressable>
      <BottomSheet ref={bottomSheetRef}>
        <View style={styles.bottomSheetContent}>
          <Image
            source={require('@images/match-recommendation-screen/schmoozed-you-badge.webp')}
            style={styles.schmoozedYouBadge}
          />
          <StyledText style={styles.bottomSheetText} variant="b1-m">
            This person has already schmoozed you, schmooze back to connect
            instantly
          </StyledText>
        </View>
      </BottomSheet>
    </>
  );
};

export default SchmoozedYouTag;
