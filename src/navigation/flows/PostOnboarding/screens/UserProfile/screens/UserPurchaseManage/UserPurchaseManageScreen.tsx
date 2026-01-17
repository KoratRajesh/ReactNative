import { View } from 'react-native';
import styles from './styles';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, dimensions } from '@foundation';
import {
  BackWithShaftIcon,
  PrimaryButton,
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
import { useEffect } from 'react';
import { formatSubscriptionDate } from '@utils';

const UserPurchaseManageScreen = ({ navigation }: Props) => {
  const { data, refetch } = useFetchAvailableItems();
  const logEvent = (eventName: string) => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.SubscriptionDetailsScreen,
      eventName,
      properties: {
        entitlement_id: data?.premiumDetails.entitlementId ?? -1,
        sku_id: data?.premiumDetails.skuId ?? '',
      },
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

  useEffect(() => {
    refetch();
  }, [refetch]);

  if (!data) {
    return <ScreenFrame />;
  }
  return (
    <ScreenFrame>
      <View style={[styles.wrapper, wrapperStyles]}>
        <View style={styles.titleWrapper}>
          <TopNavIconButton
            icon={<BackWithShaftIcon size={dimensions[5]} />}
            size="md"
            onPress={navigateToPreviousScreen}
          />
          <OutlinedText variant="h2-pro">Subscription details</OutlinedText>
        </View>
        <View style={styles.cardWrapper}>
          <PurchaseDetail
            source={require('@images/user-profile/Timer.webp')}
            title="Subscription type"
            value={data.premiumDetails.subscriptionName}
          />
          <Divider color={colors.divider.dividerWhiteDiv} />
          <PurchaseDetail
            source={require('@images/user-profile/DocumentStack.webp')}
            title="Start date"
            value={formatSubscriptionDate(
              data.premiumDetails.subscriptionStartDate
            )}
          />
          <Divider color={colors.divider.dividerWhiteDiv} />
          <PurchaseDetail
            source={require('@images/user-profile/Calendar.webp')}
            title={`${
              data.premiumDetails.autoRenewEnabled ? 'Renewal' : 'Expiry'
            } date`}
            value={formatSubscriptionDate(
              !data.premiumDetails.autoRenewEnabled
                ? data.premiumDetails.subscriptionEndDate
                : data.premiumDetails.renewalDate
            )}
          />
          <Divider color={colors.divider.dividerWhiteDiv} />
          <PurchaseDetail
            source={require('@images/user-profile/Cart.webp')}
            title="Subscription via"
            value={data.premiumDetails.availableOn.replace('_', ' ')}
          />
        </View>
        <Show when={!data.premiumDetails.autoRenewEnabled}>
          <Show
            when={
              data.premiumDetails.validityType !== 'LIFETIME' &&
              !data.premiumDetails.availableOn.startsWith('Schmooze')
            }
          >
            <StyledText
              style={{
                color: colors.typography.onyx,
                textAlign: 'center',
              }}
            >
              You have cancelled the auto-renewal of your subscription
            </StyledText>
          </Show>
        </Show>
      </View>
      <Show when={data.premiumDetails.autoRenewEnabled}>
        <View style={styles.buttonWrapper}>
          <PrimaryButton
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
