import { View } from 'react-native';
import FastImage from 'react-native-fast-image';
import Animated, {
  interpolate,
  useAnimatedStyle,
  withTiming,
} from 'react-native-reanimated';
import { StyledText } from '@components';
import GradientOverlay from '../GradientOverlay';

import { useCardOffset } from '../../providers';

import styles from './styles';
import { colors, dimensions } from '@foundation';
import AnimatedLottieView from 'lottie-react-native';

import type { Props } from './types';

const ANIMATION_CUTOFF = 10;

const CardContentOverlay = ({
  children,
  swipeCutoffX,
  swipeCutoffY,
  hideRelate,
}: Props) => {
  const {
    offsetX,
    offsetY,
    doubleTapLottieScale,
    doubleTapOffsetY,
    doubleTapOpacity,
  } = useCardOffset();

  const superLikeSwipeUpStyle = useAnimatedStyle(() => {
    // Bookmark gesture is swiping upwards hence offsetY becomes negative when swiped up.
    return {
      opacity: interpolate(
        offsetY.value,
        [-swipeCutoffY, -ANIMATION_CUTOFF],
        [1, 0]
      ),
    };
  });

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

  const snoozeOverlayStyle = useAnimatedStyle(() => {
    // Bookmark gesture is swiping left hence offsetX decreases (becomes negative).
    return {
      opacity: interpolate(
        offsetX.value,
        [-swipeCutoffX + 1, -ANIMATION_CUTOFF],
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

  const lottieStyle = useAnimatedStyle(() => {
    return {
      transform: [
        {
          scale: interpolate(
            offsetY.value,
            [swipeCutoffY, ANIMATION_CUTOFF],
            [0, 0.1]
          ),
        },
      ],
    };
  });

  const doubleTapLottieStyle = useAnimatedStyle(() => {
    return {
      transform: [
        {
          scale: withTiming(doubleTapLottieScale.value, { duration: 300 }),
        },
      ],
    };
  });

  const superLikeDoubleTapStyle = useAnimatedStyle(() => {
    return {
      opacity: doubleTapOpacity.value,
      transform: [{ translateY: doubleTapOffsetY.value }],
    };
  });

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
            colors={['#A4D9FB', '#38769F']}
            end={1}
            start={0.0132}
          >
            <Animated.View
              style={[styles.lottieWrapper, lottieStyle, doubleTapLottieStyle]}
            >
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
          <FastImage
            source={require('@assets/images/meme-swipe-screen/snooze.webp')}
            style={{
              height: dimensions[24],
              width: dimensions[24],
            }}
          />
          <StyledText variant="h2">MEH</StyledText>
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
          <FastImage
            source={require('@assets/images/meme-swipe-screen/schmooze.webp')}
            style={{
              height: dimensions[24],
              width: dimensions[24],
            }}
          />
          <StyledText variant="h2">LOL</StyledText>
        </GradientOverlay>
      </Animated.View>
    </View>
  );
};

export default CardContentOverlay;
