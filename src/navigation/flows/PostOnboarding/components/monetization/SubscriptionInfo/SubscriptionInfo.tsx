import { BottomSheet, BottomSheetRef, InfoIcon, StyledText } from '@components';
import { colors } from '@foundation';
import { Pressable, View } from 'react-native';
import styles from './styles';
import { Props } from './types';
import { useRef } from 'react';
import { AnalyticsManager, EventEnum } from '@managers';
import { InfoSheet } from './components';

const SubscriptionInfo = ({ variant }: Props) => {
  const infoSheetRef = useRef<BottomSheetRef>(null);
  const presentSheet = () => {
    AnalyticsManager.logEvent({
      eventName: 'Pressed Subscription info',
      eventType: EventEnum.PremiumScreen,
    });
    infoSheetRef.current?.present();
  };
  return (
    <>
      <Pressable
        style={[
          styles.tipWrapper,
          { borderWidth: variant === 'outlined' ? 1.2 : 0 },
        ]}
        onPress={presentSheet}
      >
        <View style={styles.infoIcon}>
          <InfoIcon color={colors.typography.onyx} size={16} />
        </View>
        <StyledText style={styles.tooltipText} variant="b2-m">
          {'Unused Supervibes and compliments expire at the end of every week'}
        </StyledText>
      </Pressable>
      <BottomSheet ref={infoSheetRef}>
        <InfoSheet />
      </BottomSheet>
    </>
  );
};

export default SubscriptionInfo;
