import { BottomSheet, BottomSheetRef, InfoIcon, StyledText } from '@components';
import { colors } from '@foundation';
import { Pressable, View } from 'react-native';
import styles from './styles';
import { Props } from './types';
import { useRef } from 'react';
import { AnalyticsManager, EventEnum } from '@managers';
import { InfoSheet } from './components';

const SubscriptionInfo = ({ variant, onPress }: Props) => {
  const infoSheetRef = useRef<BottomSheetRef>(null);
  const presentSheet = () => {
    // Call the onPress function if it exists. This is optional and is used to trigger any action that needs to be performed when the user presses the SubscriptionInfo component. If the function is not provided, this line is a no-op and does nothing.
    onPress?.();
    AnalyticsManager.logEvent({
      eventName: 'Pressed Subscription info',
      eventType: EventEnum.PremiumScreen,
    });
    setTimeout(() => {
      infoSheetRef.current?.present();
    }, 100);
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
