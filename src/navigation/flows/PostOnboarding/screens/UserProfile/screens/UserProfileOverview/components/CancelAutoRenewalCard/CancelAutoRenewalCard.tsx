import { StyledText } from '@components';
import { Pressable, View } from 'react-native';
import { styles } from './styles';
import type { Props } from './types';
import FastImage from '@d11/react-native-fast-image';
import { formatSubscriptionDate, getDaysRemaining } from '@utils';
import { useCallback, useEffect, useRef } from 'react';
import { AnalyticsManager, EventEnum } from '@managers';

const CancelAutoRenewalCard = ({
  onPressCancelAutoRenewal,
  endDate = '',
  groupType = 'SUBSCRIPTION',
  subscriptionName = '',
  validityType = '',
}: Props) => {
  const premium =
    groupType === 'SUBSCRIPTION_VIP'
      ? 'Premium Max  '
      : groupType === 'SUBSCRIPTION_PLUS'
      ? 'Premium Pro'
      : 'Premium Lite';
  const infoText = `You already have a ${subscriptionName?.toLocaleLowerCase()} ${premium} subscription, cancel it before ${formatSubscriptionDate(
    endDate
  )} to avoid auto-renewal`;

  const hasLogged = useRef(false);
  const daysRemaining = getDaysRemaining(endDate);
  const callEvent = useCallback(
    (eventName: string) => {
      AnalyticsManager.logEvent({
        eventType: EventEnum.AutoRenewalPopup,
        eventName,
        properties: {
          validityType,
          days_to_autorenew: daysRemaining ?? 0,
        },
      });
    },
    [daysRemaining, validityType]
  );

  const onPress = () => {
    callEvent('Clicked');
    onPressCancelAutoRenewal();
  };

  useEffect(() => {
    if (hasLogged.current) return;
    callEvent('Appeared');
    hasLogged.current = true;
  }, [callEvent]);

  return (
    <View style={styles.wrapper}>
      <View style={styles.content}>
        <FastImage
          resizeMode="contain"
          source={require('@images/profile-verification-screen/warning.webp')}
          style={styles.image}
        />
        <StyledText style={styles.text} variant="b2-m">
          {infoText}
        </StyledText>
      </View>
      <Pressable style={styles.buttonContainer} onPress={onPress}>
        <StyledText style={styles.buttonText}>Cancel auto-renewal</StyledText>
      </Pressable>
    </View>
  );
};

export default CancelAutoRenewalCard;
