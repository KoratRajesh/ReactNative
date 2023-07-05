import { useRef } from 'react';
import {
  LayoutChangeEvent,
  LayoutRectangle,
  Platform,
  View,
} from 'react-native';
import Animated, {
  Extrapolation,
  interpolate,
  useAnimatedStyle,
  useDerivedValue,
} from 'react-native-reanimated';
import Rive, { Alignment, Fit } from 'rive-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAssets } from 'expo-asset';
import { useNavigation } from '@react-navigation/native';

import {
  BackWithShaftIcon,
  BookmarkIcon,
  IconButton,
  PreferenceIcon,
  Show,
  TopNavIconButton,
} from '@components';
import Avatar from '../Avatar';

import { dimensions } from '@foundation';
import styles from './styles';

import type { Props } from './types';
import type { NavigationProp } from '../../types';

const EXPANDED_PADDING = dimensions[44];
const COLLAPSED_PADDING = dimensions[5];
const COLLAPSE_OFFSET = EXPANDED_PADDING - COLLAPSED_PADDING;

const RIVE_FILE_REMOTE_URL =
  'https://res.cloudinary.com/schmooze/raw/authenticated/s--th2b3k1o--/v1674312856/react-native-app/Profile%20Overview%20Screen/header-background.riv';

const Header = ({ scrollOffset }: Props) => {
  const navigation = useNavigation<NavigationProp>();

  /**
   * Varies from 0 to 1. Full collapse is represented by 1 whereas fully expanded is
   * represented y 0.
   */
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
      paddingTop: Math.max(top, dimensions[14]),
      paddingBottom: interpolate(
        collapseProgress.value,
        [0, 1],
        [EXPANDED_PADDING, COLLAPSED_PADDING]
      ),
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

  const navigateToPreviousScreen = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
  };

  const navigateToProfileEditScreen = () => {
    navigation.navigate('UserProfileDetails');
  };

  const navigateToSettingsScreen = () => {
    navigation.navigate('Settings');
  };

  return (
    <Animated.View style={[styles.wrapper, wrapperStyle]}>
      <Background />

      <View style={styles.row} onLayout={barLayoutHandler}>
        <TopNavIconButton
          icon={<BackWithShaftIcon size={dimensions[4]} />}
          size="md"
          onPress={navigateToPreviousScreen}
        />

        <Avatar
          collapseProgress={collapseProgress}
          selfRectRef={avatarLayoutRef}
          onPress={navigateToProfileEditScreen}
        />

        <View style={styles.rightIconsWrapper}>
          <IconButton icon={<BookmarkIcon size={dimensions[4]} />} size="md" />
          <IconButton
            icon={<PreferenceIcon size={dimensions[3.5]} />}
            size="md"
            onPress={navigateToSettingsScreen}
          />
        </View>
      </View>
    </Animated.View>
  );
};

const Background = () => {
  const [assets] = useAssets([
    require('@rive/user-profile-screen/header-background.riv'),
  ]);
  const animationUrl = Platform.select({
    android: RIVE_FILE_REMOTE_URL,
    ios: assets?.[0].localUri ?? '',
    default: assets?.[0].localUri ?? '',
  });

  return (
    <Show when={!!animationUrl}>
      <Rive
        autoplay
        alignment={Alignment.Center}
        fit={Fit.Cover}
        style={styles.background}
        url={animationUrl}
      />
    </Show>
  );
};

export default Header;
