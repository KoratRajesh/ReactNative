import { View } from 'react-native';
import styles from './styles';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, dimensions } from '@foundation';
import {
  BackWithShaftIcon,
  BaseButton,
  Divider,
  OutlinedText,
  ScreenFrame,
  Show,
  StyledText,
  TopNavIconButton,
} from '@components';
import type { Props } from './types';
import { PurchaseDetail } from './components';
import { useFetchAvailableItems } from '@hooks';

import { AnalyticsManager, EventEnum } from '@managers';
import { useFocusEffect } from '@react-navigation/native';

const UserPurchaseManageScreen = ({ navigation }: Props) => {
  const { data, refetch } = useFetchAvailableItems();
  const logEvent = (eventName: string) => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.SubscriptionDetailsScreen,
      eventName,
    });
  };

  const navigateToPreviousScreen = () => {
    logEvent('Back button');
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
  };

  const { top } = useSafeAreaInsets();
  const wrapperStyles = { paddingTop: Math.max(top, dimensions[12]) };

  useFocusEffect(() => {
    refetch();
  });

  if (!data) {
    return <ScreenFrame />;
  }

  const {
    availableOn,
    subscriptionEndDate,
    subscriptionStartDate,
    validityType,
    autoRenewEnabled,
    renewalDate,
  } = data.premiumDetails;
  console.log(autoRenewEnabled);
  return (
    <ScreenFrame>
      <View style={[styles.wrapper, wrapperStyles]}>
        <View style={styles.titleWrapper}>
          <TopNavIconButton
            size="md"
            icon={
              <BackWithShaftIcon color={colors.blueTypo} size={dimensions[4]} />
            }
            onPress={navigateToPreviousScreen}
          />
          <OutlinedText variant="h2-pro">Subscription details</OutlinedText>
        </View>
        <View style={styles.cardWrapper}>
          <PurchaseDetail
            source={require('@images/user-profile/Timer.webp')}
            title="Subscription type"
            value={validityType}
          />
          <Divider color={colors.babyBlue} />
          <PurchaseDetail
            source={require('@images/user-profile/DocumentStack.webp')}
            title="Start date"
            value={subscriptionStartDate.split(',')[0]}
          />
          <Divider color={colors.babyBlue} />
          <PurchaseDetail
            source={require('@images/user-profile/Calendar.webp')}
            title={`${autoRenewEnabled ? 'Renewal' : 'Expiry'} date`}
            value={
              !autoRenewEnabled
                ? subscriptionEndDate.split(',')[0]
                : renewalDate.split(',')[0]
            }
          />
          <Divider color={colors.babyBlue} />
          <PurchaseDetail
            source={require('@images/user-profile/Cart.webp')}
            title="Subscription via"
            value={availableOn.replace('_', ' ')}
          />
        </View>
        <Show when={!autoRenewEnabled}>
          <StyledText style={{ color: colors.onyxBlue, textAlign: 'center' }}>
            You have cancelled the auto-renewal of your subscription
          </StyledText>
        </Show>
      </View>
      <Show when={autoRenewEnabled}>
        <View style={{ paddingHorizontal: 20, paddingBottom: 32 }}>
          <BaseButton
            label="Cancel Subscription"
            onPress={() => {
              logEvent('Cancel my subscription');
              navigation.navigate('UserPurchaseCancel');
            }}
          />
        </View>
      </Show>
    </ScreenFrame>
  );
};

export default UserPurchaseManageScreen;
