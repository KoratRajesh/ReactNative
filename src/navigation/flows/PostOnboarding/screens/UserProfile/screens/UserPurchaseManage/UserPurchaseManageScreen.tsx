import { View } from 'react-native';
import styles from './styles';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, dimensions } from '@foundation';
import {
  BackWithShaftIcon,
  BaseButton,
  Divider,
  ScreenFrame,
  StyledText,
  TopNavIconButton,
} from '@components';
import type { Props } from './types';
import { PurchaseDetail } from './components';
import { useFetchAvailableItems } from '@hooks';
import { formatDate } from '../../utils';
import { AnalyticsManager, EventEnum } from '@managers';

const UserPurchaseManageScreen = ({ navigation }: Props) => {
  const { data } = useFetchAvailableItems();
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

  if (!data) {
    return <ScreenFrame />;
  }

  const {
    availableOn,
    subscriptionEndDate,
    subscriptionStartDate,
    validityType,
  } = data.premiumDetails;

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
          <StyledText variant="h2">Subscription details</StyledText>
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
            value={formatDate(subscriptionStartDate)}
          />
          <Divider color={colors.babyBlue} />
          <PurchaseDetail
            source={require('@images/user-profile/Calendar.webp')}
            title="Renewal date"
            value={formatDate(subscriptionEndDate)}
          />
          <Divider color={colors.babyBlue} />
          <PurchaseDetail
            source={require('@images/user-profile/Cart.webp')}
            title="Subscription via"
            value={availableOn.replace('_', ' ')}
          />
        </View>
      </View>
      <View style={{ paddingHorizontal: 20, paddingBottom: 32 }}>
        <BaseButton
          label="Cancel Subscription"
          onPress={() => {
            logEvent('Cancel my subscription');
            navigation.navigate('UserPurchaseCancel');
          }}
        />
      </View>
    </ScreenFrame>
  );
};

export default UserPurchaseManageScreen;
