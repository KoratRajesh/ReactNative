import { useRef } from 'react';
import { Pressable, View } from 'react-native';
import { Image } from 'expo-image';
import { BottomSheet, BottomSheetRef, InfoIcon, StyledText } from '@components';

import styles from './styles';
import { colors, dimensions } from '@foundation';

import type { Props } from './types';

const CountBadge = ({ count }: Props) => {
  const bottomSheetRef = useRef<BottomSheetRef>(null);
  const openBottomSheet = () => {
    if (bottomSheetRef.current) {
      bottomSheetRef.current.present();
    }
  };

  return (
    <>
      <Pressable style={styles.wrapper} onPress={openBottomSheet}>
        <StyledText variant="c1">💗</StyledText>
        <StyledText variant="b2-m">{count} people liked you</StyledText>
        <View style={styles.iconWrapper}>
          <InfoIcon color={colors.emeraldGreen} size={dimensions[3]} />
        </View>
      </Pressable>
      <BottomSheet ref={bottomSheetRef}>
        <View style={styles.bottomSheetContent}>
          <Image
            source={require('@images/schmoozed-you-matches-screen/schmoozed-you-badge.webp')}
            style={styles.schmoozedYouBadge}
          />
          <View style={styles.bottomSheetTextWrapper}>
            <StyledText variant="h4">{count} people liked you</StyledText>
            <StyledText style={styles.bottomSheetDescription} variant="b1-m">
              This person has already schmoozed you, schmooze back to connect
              instantly
            </StyledText>
          </View>
        </View>
      </BottomSheet>
    </>
  );
};

export default CountBadge;
