import { Image, View } from 'react-native';
import Animated, {
  interpolate,
  useAnimatedStyle,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';

import { Stack, StyledText } from '@components';

import { useCardOffset } from '../../providers';

import styles from './styles';
import { colors, dimensions } from '@foundation';

import { GradientOverlayProps, Props } from './types';

const ANIMATION_CUTOFF = 10;

const CardContentOverlay = ({
  children,
  swipeCutoffX,
  swipeCutoffY,
}: Props) => {
  const { offsetX, offsetY } = useCardOffset();

  const bookmarkOverlayStyle = useAnimatedStyle(() => {
    // Bookmark gesture is swiping upwards hence offsetY becomes negative when swiped up.
    return {
      opacity: interpolate(
        offsetY.value,
        [-swipeCutoffY, -ANIMATION_CUTOFF],
        [1, 0]
      ),
    };
  });

  const shareOverlayStyle = useAnimatedStyle(() => {
    // Share gesture is swiping downward hence offsetY increases (becomes positive).
    return {
      opacity: interpolate(
        offsetY.value,
        [ANIMATION_CUTOFF, swipeCutoffY],
        [0, 1]
      ),
    };
  });

  const snoozeOverlayStyle = useAnimatedStyle(() => {
    // Bookmark gesture is swiping left hence offsetX decreases (becomes negative).
    return {
      opacity: interpolate(
        offsetX.value,
        [-swipeCutoffX, -ANIMATION_CUTOFF],
        [1, 0]
      ),
    };
  });

  const schmoozeOverlayStyle = useAnimatedStyle(() => {
    // Schmooze gesture is swiping right hence offsetX increases (becomes positive).
    return {
      opacity: interpolate(
        offsetX.value,
        [ANIMATION_CUTOFF, swipeCutoffX],
        [0, 1]
      ),
    };
  });

  return (
    <View style={styles.wrapper}>
      {children}

      {/* Bookmark overlay */}
      <Animated.View style={[styles.overlay, bookmarkOverlayStyle]}>
        <GradientOverlay
          colors={[colors.white, colors.neumBlue]}
          end={1}
          start={0.0132}
        >
          <Stack gap={dimensions[4]} style={styles.contentWrapper}>
            <Image
              source={require('@assets/images/meme-swipe-screen/bookmark.webp')}
            />
            <StyledText variant="h2">Bookmark</StyledText>
          </Stack>
        </GradientOverlay>
      </Animated.View>

      {/* Share overlay */}
      <Animated.View style={[styles.overlay, shareOverlayStyle]}>
        <GradientOverlay
          colors={[colors.neumLimeGreen, colors.white]}
          end={0.9813}
          start={0.0223}
        >
          <Stack gap={dimensions[4]} style={styles.contentWrapper}>
            <Image
              source={require('@assets/images/meme-swipe-screen/share.webp')}
            />
            <StyledText variant="h2">Share</StyledText>
          </Stack>
        </GradientOverlay>
      </Animated.View>

      {/* Snooze overlay */}
      <Animated.View style={[styles.overlay, snoozeOverlayStyle]}>
        <GradientOverlay
          colors={[colors.neumRed, colors.red]}
          end={1.0449}
          start={-0.014}
        >
          <Stack gap={dimensions[4]} style={styles.contentWrapper}>
            <Image
              source={require('@assets/images/meme-swipe-screen/snooze.webp')}
            />
            <StyledText variant="h2">MEH</StyledText>
          </Stack>
        </GradientOverlay>
      </Animated.View>

      {/* Schmooze overlay */}
      <Animated.View style={[styles.overlay, schmoozeOverlayStyle]}>
        <GradientOverlay
          colors={[colors.aquamarineGreenExtraLight, colors.neumGreen]}
          end={1.0326}
          start={0.0162}
        >
          <Stack gap={dimensions[4]} style={styles.contentWrapper}>
            <Image
              source={require('@assets/images/meme-swipe-screen/schmooze.webp')}
            />
            <StyledText variant="h2">LOL</StyledText>
          </Stack>
        </GradientOverlay>
      </Animated.View>
    </View>
  );
};

const GradientOverlay = ({
  children,
  colors,
  end,
  start,
}: GradientOverlayProps) => {
  return (
    <LinearGradient
      colors={colors}
      end={{ x: 0.5, y: end }}
      start={{ x: 0.5, y: start }}
      style={styles.gradient}
    >
      {children}
    </LinearGradient>
  );
};

export default CardContentOverlay;
