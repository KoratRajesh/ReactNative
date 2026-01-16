import * as Haptics from 'expo-haptics';

import { DashedLine, Show, StyledText } from '@components';
import type { IconMap } from './types';
import { Pressable, View } from 'react-native';
import { useCallback, useMemo } from 'react';
import { useFetchAvailableItems, useUserDetailsQuery } from '@hooks';

import { AnalyticsManager } from '@managers';
import { EventEnum } from '@managers';
import FastImage from '@d11/react-native-fast-image';
import type { SchmoozedYouMatchesScreenNavigationProp } from '../../../../types';
import Toast from 'react-native-toast-message';
import { colors } from '@foundation';
import { getAge } from '@utils';
import styles from './styles';
import { useNavigation } from '@react-navigation/native';

const Header = () => {
  const navigation = useNavigation<SchmoozedYouMatchesScreenNavigationProp>();

  const { data: userProfile } = useUserDetailsQuery();
  const isUnderAge = (getAge(userProfile?.dob ?? new Date()) ?? 0) < 18;

  const { data: hasPremium = false } = useFetchAvailableItems({
    select: (data) => data.hasPremium,
  });
  const showInfoToast = (text: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    Toast.show({
      bottomOffset: 60,
      type: 'infoToast',
      props: { bgColor: colors.common.black, text1: text },
      position: 'bottom',
    });
  };

  const onPressVerifyProfile = useCallback(
    (isVerified: boolean) => {
      if (!isVerified) {
        AnalyticsManager.logEvent({
          eventType: EventEnum.VerifyProfileNudge,
          eventName: 'Clicked',
          properties: {
            flow: 'sy_empty_state',
          },
        });
        navigation.navigate('UserProfile', {
          screen: 'UserProfileEdit',
          params: {
            incognitoStatus: false,
            openCompletetionModal: false,
            scrollToSection: 'verify',
          },
        });
      } else {
        showInfoToast('Your profile is verified');
      }
    },
    [navigation]
  );

  const onPressCompleteProfile = useCallback(
    (isComplete: boolean) => {
      if (isComplete) {
        showInfoToast('Your profile is completed');
      } else {
        navigation.navigate('UserProfile', {
          screen: 'UserProfileEdit',
          params: { openCompletetionModal: true },
        });
        AnalyticsManager.logEvent({
          eventType: EventEnum.SchmoozedYouScreen,
          eventName: 'Edit profile',
        });
      }
    },
    [navigation]
  );

  const onPressPremium = useCallback(() => {
    if (hasPremium) {
      navigation.navigate('UserProfile', { screen: 'UserPurchaseDetails' });
    } else {
      // navigation.navigate('Monetization', {
      //   screen: 'Pricing',
      //   params: {
      //     groupType: 'ALL',
      //     isSwipeable: true,
      //     onSuccess: onPaymentSuccess,
      //     source: 'Empty Schmoozed You Tab',
      //   },
      // });
      navigation.navigate('Monetization', {
        screen: 'PremiumTiers',
        params: { groupType: 'SUBSCRIPTION_PLUS', source: 'Tips Card' },
      });
    }
  }, [hasPremium, navigation]);

  const iconsMap: IconMap = useMemo(() => {
    if (!userProfile) return [];
    const map: IconMap = [];
    const isProfileVerified = userProfile.isProfileVerified || false;
    const profileCompletionPercentage =
      userProfile.profileCompletionPercentage || 0;
    const onPressVerify = () => onPressVerifyProfile(isProfileVerified);
    const onPressComplete = () =>
      onPressCompleteProfile(profileCompletionPercentage == 100);

    if (isProfileVerified) {
      map.push({
        icon: require('@images/profile-verification-screen/verified-icon.webp'),
        label: 'Verify\nProfile',
        onPress: onPressVerify,
      });
    } else {
      map.push({
        icon: require('@images/schmoozed-you-matches-screen/verified-disabled-icon.webp'),
        label: 'Verify\nProfile',
        onPress: onPressVerify,
      });
    }
    if (profileCompletionPercentage == 100) {
      map.push({
        icon: require('@images/schmoozed-you-matches-screen/hundred-filled.webp'),
        label: 'Complete\nProfile',
        onPress: onPressComplete,
      });
    } else {
      map.push({
        icon: require('@images/schmoozed-you-matches-screen/hundred-disabled.webp'),
        label: 'Complete\nProfile',
        onPress: onPressComplete,
      });
    }
    if (hasPremium) {
      map.push({
        icon: require('@images/user-profile/PremiumCrown.webp'),
        label: 'Premium\nMember',
        onPress: onPressPremium,
      });
    } else {
      map.push({
        icon: require('@images/schmoozed-you-matches-screen/premium-crown-disabled.webp'),
        label: 'Premium\nMember',
        onPress: onPressPremium,
      });
    }
    return map;
  }, [
    hasPremium,
    onPressCompleteProfile,
    onPressPremium,
    onPressVerifyProfile,
    userProfile,
  ]);
  return (
    <View style={styles.wrapper}>
      <StyledText variant="h4">Get the most out of Schmooze</StyledText>
      <Show when={!isUnderAge}>
        <>
          <View style={styles.headerDivider}>
            <DashedLine
              axis="horizontal"
              dashColor={colors.divider.dividerWhiteDiv}
              dashThickness={2}
            />
          </View>
          <View>
            <View style={styles.iconRow}>
              {iconsMap.map((icon) => (
                <Pressable
                  key={icon.label}
                  style={styles.itemWrapper}
                  onPress={icon.onPress}
                >
                  <View style={styles.iconWrapper}>
                    <FastImage source={icon.icon} style={styles.icon} />
                  </View>
                  <StyledText style={styles.text} variant="c1-m">
                    {icon.label}
                  </StyledText>
                </Pressable>
              ))}
            </View>
          </View>
        </>
      </Show>
    </View>
  );
};

export default Header;
