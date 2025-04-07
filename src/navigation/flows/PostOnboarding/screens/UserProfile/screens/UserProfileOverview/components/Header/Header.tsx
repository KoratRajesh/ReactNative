import { useRef } from 'react';
import { LayoutChangeEvent, LayoutRectangle, View } from 'react-native';
import Animated, {
  Extrapolation,
  interpolate,
  useAnimatedStyle,
  useDerivedValue,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';

import { SettingsIcon, TopNavIconButton } from '@components';
import Avatar from '../Avatar';

import { dimensions, gradients } from '@foundation';
import styles from './styles';

import type { Props } from './types';
import type { NavigationProp } from '../../types';

import { AnalyticsManager, EventEnum } from '@managers';
import { LinearGradient } from 'expo-linear-gradient';
import { useUserDetailsQuery } from '@hooks';

const EXPANDED_PADDING = dimensions[44];
const COLLAPSED_PADDING = dimensions[5];
const COLLAPSE_OFFSET = EXPANDED_PADDING - COLLAPSED_PADDING;
const AnimatedGradient = Animated.createAnimatedComponent(LinearGradient);
const Header = ({ scrollOffset }: Props) => {
  const { data: percentComplete = 10 } = useUserDetailsQuery({
    select: (data) => data.profileCompletionPercentage,
  });

  const navigation = useNavigation<NavigationProp>();

  const collapseProgress = useDerivedValue(() => {
    return interpolate(
      scrollOffset.value,
      [0, COLLAPSE_OFFSET],
      [0, 1],
      Extrapolation.CLAMP
    );
  });

  const { top } = useSafeAreaInsets();
  const wrapperStyle = useAnimatedStyle(() => {
    return {
      paddingTop: Math.max(top, dimensions[12]),
      paddingBottom: EXPANDED_PADDING,
    };
  });
  const avatarLayoutRef = useRef<LayoutRectangle | null>(null);

  const barLayoutHandler = ({ nativeEvent }: LayoutChangeEvent) => {
    const buttonAvatarGap = dimensions[4];
    const horizontalOffset = nativeEvent.layout.height + buttonAvatarGap;

    avatarLayoutRef.current = {
      height: nativeEvent.layout.height,
      y: 0,
      width: nativeEvent.layout.width,
      x: horizontalOffset,
    };
  };

  const navigateToProfileEditScreen = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.MyProfileScreen,
      eventName: 'Edit profile top button',
      properties: {
        current_profile_completion_score: percentComplete,
      },
    });
    navigation.navigate('UserProfile', {
      screen: 'UserProfileEdit',
      params: { incognitoStatus: false },
    });
  };

  const navigateToPersonalSettingsScreen = () => {
    navigation.navigate('PersonalSettings');
  };

  return (
    <AnimatedGradient
      colors={gradients.userProfileHeader}
      style={[styles.wrapper, wrapperStyle]}
    >
      <View style={styles.row} onLayout={barLayoutHandler}>
        <TopNavIconButton
          icon={<SettingsIcon size={dimensions[5]} />}
          size="md"
          onPress={navigateToPersonalSettingsScreen}
        />
      </View>

      <Avatar
        collapseProgress={collapseProgress}
        onPress={navigateToProfileEditScreen}
      />
    </AnimatedGradient>
  );
};

export default Header;
