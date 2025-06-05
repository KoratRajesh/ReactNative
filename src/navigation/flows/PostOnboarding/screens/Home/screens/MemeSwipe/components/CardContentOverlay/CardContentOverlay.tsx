import { memo } from 'react';
import { View } from 'react-native';
import FastImage from '@d11/react-native-fast-image';
import Animated, {
  interpolate,
  useAnimatedStyle,
} from 'react-native-reanimated';
import { StyledText } from '@components';
import GradientOverlay from '../GradientOverlay';

import { useCardOffset } from '../../providers';

import styles from './styles';
import { colors, dimensions } from '@foundation';
import AnimatedLottieView from 'lottie-react-native';

import type { Props } from './types';

const ANIMATION_CUTOFF = 10;

const SuperLikeOverlay = memo(() => (
  <Animated.View style={styles.lottieWrapper}>
    <AnimatedLottieView
      autoPlay
      cacheComposition={false}
      source={require('@lottie/meme-swipe/super-like.json')}
      style={styles.lottie}
    />
    <StyledText style={styles.superLikeText} variant="h4">
      SUPER LIKE
    </StyledText>
  </Animated.View>
));

const SnoozeOverlay = memo(() => (
  <>
    <FastImage
      source={require('@assets/images/meme-swipe-screen/snooze.webp')}
      style={{
        height: dimensions[24],
        width: dimensions[24],
      }}
    />
    <StyledText variant="h2">MEH</StyledText>
  </>
));

const SchmoozeOverlay = memo(() => (
  <>
    <FastImage
      source={require('@assets/images/meme-swipe-screen/schmooze.webp')}
      style={{
        height: dimensions[24],
        width: dimensions[24],
      }}
    />
    <StyledText variant="h2">LOL</StyledText>
  </>
));

const CardContentOverlay = ({
  children,
  swipeCutoffX,
  swipeCutoffY,
  hideRelate,
}: Props) => {
  const { offsetX, offsetY, doubleTapOpacity } = useCardOffset();

  // Optimize animation styles with appropriate dependencies
  const superLikeSwipeUpStyle = useAnimatedStyle(
    () => ({
      opacity: interpolate(
        offsetY.value,
        [-swipeCutoffY, -ANIMATION_CUTOFF],
        [1, 0]
      ),
    }),
    [swipeCutoffY]
  );

  // const shareOverlayStyle = useAnimatedStyle(() => {
  //   // Share gesture is swiping downward hence offsetY increases (becomes positive).
  //   return {
  //     opacity: interpolate(
  //       offsetY.value,
  //       [ANIMATION_CUTOFF, swipeCutoffY],
  //       [0, 1]
  //     ),
  //   };
  // });

  const snoozeOverlayStyle = useAnimatedStyle(
    () => ({
      opacity: interpolate(
        offsetX.value,
        [-swipeCutoffX + 1, -ANIMATION_CUTOFF],
        [1, 0]
      ),
    }),
    [swipeCutoffX]
  );

  const schmoozeOverlayStyle = useAnimatedStyle(
    () => ({
      opacity: interpolate(
        offsetX.value,
        [ANIMATION_CUTOFF, swipeCutoffX],
        [0, 1]
      ),
    }),
    [swipeCutoffX]
  );

  const superLikeDoubleTapStyle = useAnimatedStyle(
    () => ({
      opacity: doubleTapOpacity.value,
    }),
    []
  );

  return (
    <View style={styles.wrapper}>
      {children}

      {/* Bookmark overlay */}
      {!hideRelate && (
        <Animated.View
          style={[
            styles.overlay,
            superLikeSwipeUpStyle,
            superLikeDoubleTapStyle,
          ]}
        >
          <GradientOverlay
            colors={['#A3C6DE', '#8AC3E8', '#438FC1']}
            locations={[0, 0.5, 1]}
          >
            <SuperLikeOverlay />
          </GradientOverlay>
        </Animated.View>
      )}
      {/* Share overlay */}

      {/* Snooze overlay */}
      <Animated.View style={[styles.overlay, snoozeOverlayStyle]}>
        <GradientOverlay
          colors={[colors.semantics.neumRed, colors.semantics.cinnamonRed]}
          end={1.0449}
          start={-0.014}
        >
          <SnoozeOverlay />
        </GradientOverlay>
      </Animated.View>

      {/* Schmooze overlay */}
      <Animated.View style={[styles.overlay, schmoozeOverlayStyle]}>
        <GradientOverlay
          end={1.0326}
          start={0.0162}
          colors={[
            colors.semantics.aquaGreenGreen_2,
            colors.semantics.aquaGreenGreen_1,
          ]}
        >
          <SchmoozeOverlay />
        </GradientOverlay>
      </Animated.View>
    </View>
  );
};

export default memo(CardContentOverlay);
