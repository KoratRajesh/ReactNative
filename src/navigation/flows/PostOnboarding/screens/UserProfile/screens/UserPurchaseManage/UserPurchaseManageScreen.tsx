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

const UserPurchaseManageScreen = ({ navigation }: Props) => {
  const navigateToPreviousScreen = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
  };

  const { top } = useSafeAreaInsets();
  const wrapperStyles = { paddingTop: Math.max(top, dimensions[12]) };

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
          <StyledText variant="h2">Schmooze details</StyledText>
        </View>
        <View style={styles.cardWrapper}>
          <PurchaseDetail
            source={require('@images/user-profile/Timer.webp')}
            title="Subscription type"
            value="Monthly"
          />
          <Divider color={colors.babyBlue} />
          <PurchaseDetail
            source={require('@images/user-profile/DocumentStack.webp')}
            title="Start date"
            value="Monthly"
          />
          <Divider color={colors.babyBlue} />
          <PurchaseDetail
            source={require('@images/user-profile/Calendar.webp')}
            title="Renewal date"
            value="Monthly"
          />
          <Divider color={colors.babyBlue} />
          <PurchaseDetail
            source={require('@images/user-profile/Cart.webp')}
            title="Subscription via"
            value="Monthly"
          />
        </View>
      </View>
      <View style={{ paddingHorizontal: 20, paddingBottom: 32 }}>
        <BaseButton
          label="Cancel Subscription"
          onPress={() => console.log('Laosasa')}
        />
      </View>
    </ScreenFrame>
  );
};

export default UserPurchaseManageScreen;
