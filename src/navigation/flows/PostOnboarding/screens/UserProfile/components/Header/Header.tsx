import { useRef } from 'react';
import { LayoutChangeEvent, LayoutRectangle, View } from 'react-native';
import Animated, {
  Extrapolation,
  interpolate,
  useAnimatedStyle,
  useDerivedValue,
} from 'react-native-reanimated';
import Rive, { Alignment, Fit } from 'rive-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAssets } from 'expo-asset';

import {
  BackWithShaftIcon,
  BookmarkIcon,
  IconButton,
  PreferenceIcon,
  Show,
  Stack,
} from '@components';
import { Avatar } from '../Avatar';

import { dimensions } from '@foundation';
import { styles } from './styles';

import { Props } from './types';

const EXPANDED_PADDING = dimensions[44];
const COLLAPSED_PADDING = dimensions[5];
const COLLAPSE_OFFSET = EXPANDED_PADDING - COLLAPSED_PADDING;

const Header = ({ scrollOffset, onBackButtonPress }: Props) => {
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

  return (
    <Animated.View style={[styles.wrapper, wrapperStyle]}>
      <Background />

      <View style={styles.row} onLayout={barLayoutHandler}>
        <IconButton
          icon={<BackWithShaftIcon size={dimensions[5]} />}
          onPress={onBackButtonPress}
        />

        <Avatar
          collapseProgress={collapseProgress}
          selfRectRef={avatarLayoutRef}
        />

        <Stack direction="row" gap={dimensions[3]}>
          <IconButton icon={<BookmarkIcon size={dimensions[4]} />} size="sm" />
          <IconButton
            icon={<PreferenceIcon size={dimensions[3.5]} />}
            size="sm"
          />
        </Stack>
      </View>
    </Animated.View>
  );
};

const Background = () => {
  const [assets] = useAssets([
    require('@rive/user-profile-screen/header-background.riv'),
  ]);
  const animationUrl = assets?.[0].localUri ?? '';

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

export { Header };
