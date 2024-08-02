import { useCallback, useMemo } from 'react';
import { Pressable, View } from 'react-native';
import FastImage from 'react-native-fast-image';
import * as Haptics from 'expo-haptics';

import { DashedLine, Show, StyledText } from '@components';
import { colors } from '@foundation';
import { useUserDetailsQuery, useFetchAvailableItems } from '@hooks';

import styles from './styles';
import type { IconMap, Props } from './types';
import type { SchmoozedYouMatchesScreenNavigationProp } from '../../../../types';
import { useNavigation } from '@react-navigation/native';
import Toast from 'react-native-toast-message';
import { getAge } from '@utils';

const Header = ({ onPaymentSuccess }: Props) => {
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
      }
    },
    [navigation]
  );

  const onPressPremium = useCallback(() => {
    if (hasPremium) {
      navigation.navigate('UserProfile', { screen: 'UserPurchaseDetails' });
    } else {
      navigation.navigate('Monetization', {
        screen: 'Pricing',
        params: {
          groupType: 'ALL',
          isSwipeable: true,
          onSuccess: onPaymentSuccess,
        },
      });
    }
  }, [hasPremium, navigation, onPaymentSuccess]);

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
