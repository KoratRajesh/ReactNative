import { View, Pressable } from 'react-native';
import type { Props } from './types';
import { CrossIcon, HighlightedText, PrimaryButton } from '@components';
import { colors, ICON_MAP } from '@foundation';
import FastImage from '@d11/react-native-fast-image';
import styles from './styles';
import { useCallback, useEffect, useRef } from 'react';
import { AnalyticsManager, EventEnum } from '@managers';
import { formatSubscriptionDate, getDaysRemaining } from '@utils';

const CancelAutoRenewalModal = ({
  onClose,
  onPressCancelAutoRenewal,
  endDate = '',
  groupType = 'SUBSCRIPTION',
  subscriptionName = '',
  validityType = '',
}: Props) => {
  const premium =
    groupType === 'SUBSCRIPTION_VIP'
      ? 'Premium Max'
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
      <Pressable style={styles.backgroundWrapper} onPress={onClose} />
      <View style={styles.innerWrapper}>
        <Pressable style={styles.closeButton} onPress={onClose}>
          <CrossIcon
            color={colors.primary.yaleBlue}
            size={24}
            strokeWidth={1.4}
          />
        </Pressable>
        <FastImage source={ICON_MAP[groupType]} style={styles.image} />
        <HighlightedText
          color={colors.primary.yaleBlue}
          coloredWords={['before', endDate]}
          normalColor={colors.typography.onyx}
          style={styles.message}
          text={infoText}
        />
        <PrimaryButton label={'Cancel auto-renewal'} onPress={onPress} />
      </View>
    </View>
  );
};

export default CancelAutoRenewalModal;
