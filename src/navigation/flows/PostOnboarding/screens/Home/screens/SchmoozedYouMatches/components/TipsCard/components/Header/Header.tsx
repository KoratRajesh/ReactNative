import { useMemo } from 'react';
import { View } from 'react-native';
import FastImage from 'react-native-fast-image';

import { DashedLine, StyledText } from '@components';
import { colors } from '@foundation';
import { useUserDetailsQuery, useFetchAvailableItems } from '@hooks';

import styles from './styles';
import { IconMap } from './types';

const Header = () => {
  const { data: userProfile } = useUserDetailsQuery();
  const { data: hasPremium = false } = useFetchAvailableItems({
    select: (data) => data.hasPremium,
  });
  const iconsMap: IconMap = useMemo(() => {
    if (!userProfile) return [];
    const map: IconMap = [];
    const isProfileVerified = userProfile.isProfileVerified || false;
    const profileCompletionPercentage =
      userProfile.profileCompletionPercentage || 0;
    if (isProfileVerified) {
      map.push({
        icon: require('@images/profile-verification-screen/verified-icon.webp'),
        label: 'Verify\nProfile',
      });
    } else {
      map.push({
        icon: require('@images/schmoozed-you-matches-screen/verified-disabled-icon.webp'),
        label: 'Verify\nProfile',
      });
    }
    if (profileCompletionPercentage > 70) {
      map.push({
        icon: require('@images/schmoozed-you-matches-screen/hundred-filled.webp'),
        label: 'Complete\nProfile',
      });
    } else {
      map.push({
        icon: require('@images/schmoozed-you-matches-screen/hundred-disabled.webp'),
        label: 'Complete\nProfile',
      });
    }
    if (hasPremium) {
      map.push({
        icon: require('@images/user-profile/PremiumCrown.webp'),
        label: 'Premium\nMember',
      });
    } else {
      map.push({
        icon: require('@images/schmoozed-you-matches-screen/premium-crown-disabled.webp'),
        label: 'Premium\nMember',
      });
    }
    return map;
  }, [hasPremium, userProfile]);
  return (
    <View style={styles.wrapper}>
      <StyledText variant="h4">Get the most out of Schmooze</StyledText>
      <DashedLine
        axis="horizontal"
        dashColor={colors.dividerColor}
        dashThickness={2}
        style={styles.headerDivider}
      />
      <View>
        <View style={styles.iconRow}>
          {iconsMap.map((icon) => (
            <View key={icon.label} style={styles.itemWrapper}>
              <View style={styles.iconWrapper}>
                <FastImage source={icon.icon} style={styles.icon} />
              </View>
              <StyledText style={styles.text} variant="c1-m">
                {icon.label}
              </StyledText>
            </View>
          ))}
        </View>
      </View>
    </View>
  );
};

export default Header;
