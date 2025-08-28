import { View } from 'react-native';
import styles from './styles';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, dimensions } from '@foundation';
import {
  BackWithShaftIcon,
  BottomSheet,
  BottomSheetRef,
  Divider,
  ForwardIcon,
  OutlinedText,
  ScreenFrame,
  StyledText,
  TextButton,
  TopNavIconButton,
} from '@components';
import type { Props } from './types';
import FastImage from '@d11/react-native-fast-image';
import { useFetchAvailableItems, useUserDetailsQuery } from '@hooks';
import { AnalyticsManager, EventEnum } from '@managers';
import SubscriptionInfo from '@navigation/flows/PostOnboarding/components/monetization/SubscriptionInfo/SubscriptionInfo';
import { InfoSheet } from '@navigation/flows/PostOnboarding/components/monetization/SubscriptionInfo/components';
import { useRef } from 'react';

const UserPurchaseDetailsScreen = ({ navigation }: Props) => {
  const infoSheetRef = useRef<BottomSheetRef>(null);
  const { data } = useFetchAvailableItems();
  const { data: name } = useUserDetailsQuery({
    select: (state) => state.firstName,
  });

  const { top } = useSafeAreaInsets();
  const wrapperStyles = { paddingTop: Math.max(top, dimensions[12]) };
  const logEvent = (eventName: string) => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.PremiumScreen,
      eventName,
    });
  };

  if (!data) {
    return <ScreenFrame />;
  }

  const navigateToPreviousScreen = () => {
    logEvent('Back button');
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
  };
  const navigateToManageSubscriptionScreen = () => {
    logEvent('Manage subscription');
    navigation.navigate('UserPurchaseManage');
  };

  return (
    <ScreenFrame>
      <View style={[styles.wrapper, wrapperStyles]}>
        <View style={styles.titleWrapper}>
          <TopNavIconButton
            icon={<BackWithShaftIcon size={dimensions[5]} />}
            size="md"
            onPress={navigateToPreviousScreen}
          />
          <OutlinedText variant="h2-pro">Schmooze premium</OutlinedText>
        </View>
        <View style={styles.cardWrapper}>
          <View style={styles.cardHeader}>
            <FastImage
              source={require('@images/user-profile/StarCrown.webp')}
              style={styles.topIcon}
            />
            <View style={styles.headerTextView}>
              <StyledText style={styles.text} variant="h4">
                Hey {name}!
              </StyledText>
              <StyledText
                style={[styles.text, { color: colors.typography.onyx }]}
                variant="b1-m"
              >
                Here are the details of your{' '}
                {data?.premiumDetails?.subscriptionName} Premium subscription
              </StyledText>
            </View>
          </View>
          <Divider color={colors.divider.dividerWhiteDiv} />
          <View style={styles.cardDetails}>
            <View style={[styles.validityWrapper, styles.premiumValidity]}>
              <StyledText variant="h4">Active until:</StyledText>
              <StyledText
                style={{ color: colors.typography.onyx }}
                variant="b1-m"
              >
                {data.premiumDetails?.subscriptionEndDate.split(',')[0]}
              </StyledText>
            </View>
            <View style={styles.consumableWrapper}>
              <View style={styles.consumableCard}>
                <FastImage
                  source={require('@images/user-profile/SuperlikeCircle.webp')}
                  style={{ aspectRatio: 1, height: 32, alignSelf: 'center' }}
                />
                <View style={{ flexDirection: 'column', gap: 4, flex: 1 }}>
                  <StyledText
                    variant="b2-b"
                    style={{
                      color: colors.typography.vampireBlack,
                    }}
                  >
                    Supervibe
                  </StyledText>
                  <StyledText
                    variant="b2-m"
                    style={{
                      color: colors.typography.onyx,
                      flexWrap: 'wrap',
                    }}
                  >
                    {data.itemsAvailable.superlike < 10
                      ? `0${data.itemsAvailable.superlike} left this week`
                      : data.itemsAvailable.superlike + ' left this week'}
                  </StyledText>
                </View>
              </View>
              <View style={styles.consumableCard}>
                <FastImage
                  source={require('@images/user-profile/ThunderCircle.webp')}
                  style={{ aspectRatio: 1, height: 32, alignSelf: 'center' }}
                />
                <View style={{ flexDirection: 'column', gap: 4, flex: 1 }}>
                  <StyledText
                    variant="b2-b"
                    style={{
                      color: colors.typography.vampireBlack,
                    }}
                  >
                    Compliment
                  </StyledText>
                  <StyledText
                    variant="b2-m"
                    style={{
                      color: colors.typography.onyx,
                      flexWrap: 'wrap',
                    }}
                  >
                    {data.itemsAvailable.compliment < 10
                      ? `0${data.itemsAvailable.compliment} left this week`
                      : data.itemsAvailable.compliment + ' left this week'}
                  </StyledText>
                </View>
              </View>
            </View>
            <View style={[styles.validityWrapper, styles.twoXValidity]}>
              <FastImage
                resizeMode="contain"
                source={require('@images/match-recommendation-screen/two-x-profile.webp')}
                style={{ aspectRatio: 1, height: 32 }}
              />
              <StyledText
                style={{ color: colors.typography.vampireBlack }}
                variant="b2-b"
              >
                2x profiles everyday
              </StyledText>
            </View>
          </View>
          <View style={{ alignSelf: 'center' }}>
            <TextButton
              colorScheme="blue"
              icon={<ForwardIcon color={colors.primary.yaleBlue} size={14} />}
              label="Manage subscription"
              size="md"
              onPress={() => navigateToManageSubscriptionScreen()}
            />
          </View>
        </View>
        <SubscriptionInfo
          variant="normal"
          onPress={() => infoSheetRef.current?.present()}
        />
      </View>
      <BottomSheet ref={infoSheetRef}>
        <InfoSheet />
      </BottomSheet>
    </ScreenFrame>
  );
};

export default UserPurchaseDetailsScreen;
