import { useRef } from 'react';
import {
  ImageBackground,
  LayoutChangeEvent,
  LayoutRectangle,
  View,
} from 'react-native';
import Animated, {
  Extrapolation,
  interpolate,
  useAnimatedStyle,
  useDerivedValue,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';

import {
  BackWithShaftIcon,
  BookmarkIcon,
  PreferenceIcon,
  TopNavIconButton,
} from '@components';
import Avatar from '../Avatar';

import { colors, dimensions } from '@foundation';
import styles from './styles';

import type { Props } from './types';
import type { NavigationProp } from '../../types';

const EXPANDED_PADDING = dimensions[44];
const COLLAPSED_PADDING = dimensions[5];
const COLLAPSE_OFFSET = EXPANDED_PADDING - COLLAPSED_PADDING;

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
      paddingTop: Math.max(top, dimensions[12]),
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
    navigation.navigate('UserProfileEdit');
  };

  const navigateToSettingsScreen = () => {
    navigation.navigate('Settings');
  };

  const navigateToBookmark = () => {
    navigation.navigate('UserProfileBookmarks');
  };

  return (
    <ImageBackground
      resizeMode={'cover'}
      source={require('@images/UGCFlow/profile-bg.webp')}
      imageStyle={{
        flex: 1,
      }}
    >
      <Animated.View style={[styles.wrapper, wrapperStyle]}>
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
            <TopNavIconButton
              size="md"
              icon={
                <BookmarkIcon color={colors.blueTypo} size={dimensions[4]} />
              }
              onPress={navigateToBookmark}
            />
            <TopNavIconButton
              size="md"
              icon={
                <PreferenceIcon
                  color={colors.blueTypo}
                  size={dimensions[3.5]}
                />
              }
              onPress={navigateToSettingsScreen}
            />
          </View>
        </View>
      </Animated.View>
    </ImageBackground>
  );
};

export default Header;
