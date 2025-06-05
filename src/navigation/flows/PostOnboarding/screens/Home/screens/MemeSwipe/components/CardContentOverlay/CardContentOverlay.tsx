import { View } from 'react-native';
import Animated, {
  interpolate,
  useAnimatedStyle,
} from 'react-native-reanimated';
import { Show, StyledText } from '@components';
import GradientOverlay from '../GradientOverlay';
import { useCardOffset } from '../../providers';
import styles from './styles';
import AnimatedLottieView from 'lottie-react-native';
import type { Props } from './types';

const ANIMATION_CUTOFF = 0;
const BUTTON_VIEW_WIDTH = 134;

const CardContentOverlay = ({
  children,
  swipeCutoffX,
  swipeCutoffY,
  hideRelate,
  isVideo,
  isFirstCard,
}: Props) => {
  const { offsetX, offsetY, doubleTapOpacity } = useCardOffset();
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

  const superLikeDoubleTapStyle = useAnimatedStyle(() => {
    return {
      opacity: doubleTapOpacity.value,
    };
  });

  const leftbuttonSlideStyle = useAnimatedStyle(() => {
    const progress = Math.min(Math.max(-offsetX.value / swipeCutoffX, 0), 1);
    //   const x = interpolate(
    //     -offsetX.value,
    //     [-swipeCutoffX, 0],
    //     [0, BUTTON_VIEW_WIDTH]
    //   );
    //   return {
    //     transform: [
    //       {
    //         translateX: progress >= 1 ? x : -x,
    //       },
    //     ],
    //   };
    return {
      transform: [
        {
          translateX: progress * (BUTTON_VIEW_WIDTH * 2.55),
        },
      ],
    };
  });

  const rightbuttonSlideStyle = useAnimatedStyle(() => {
    //   return {
    //     transform: [
    //       {
    //         translateX: interpolate(
    //           offsetX.value * 1.26,
    //           [0, swipeCutoffX],
    //           [0, -BUTTON_VIEW_WIDTH]
    //         ),
    //       },
    //     ],
    //   };
    const progress = Math.min(Math.max(offsetX.value / swipeCutoffX, 0), 1);
    return {
      transform: [
        {
          translateX: -progress * BUTTON_VIEW_WIDTH * 1.66,
        },
      ],
    };
  });

  const contentOpacityStyle = useAnimatedStyle(() => {
    const horizontalOpacity = interpolate(
      Math.abs(offsetX.value),
      [0, swipeCutoffX],
      [1, isVideo ? 1 : 0.25]
    );
    const verticalOpacity = interpolate(
      Math.abs(offsetY.value),
      [swipeCutoffY, 0],
      // [isVideo ? 1 : Platform.OS === 'ios' ? 0.57 : 0.53, 1]
      [isVideo ? 1 : 0.25, 1]
    );
    return {
      opacity: Math.min(horizontalOpacity, verticalOpacity),
    };
  });

  return (
    <View style={styles.wrapper}>
      <Animated.View
        style={[contentOpacityStyle, { flex: 1, zIndex: isVideo ? -1 : 1 }]}
      >
        {children}
      </Animated.View>

      {/* Bookmark overlay */}
      {!hideRelate && (
        <Animated.View
          style={[
            styles.overlay,
            superLikeSwipeUpStyle,
            superLikeDoubleTapStyle,
            { zIndex: isVideo ? 1 : -1 },
          ]}
        >
          <GradientOverlay
            locations={[0, 0.25, 0.5, 1]}
            colors={[
              'rgba(255, 255, 255, 0.94)',
              'rgba(175, 201, 228, 0.94)',
              'rgba(153, 187, 225, 0.94)',
              'rgba(119, 165, 215, 0.94)',
            ]}
          >
            <Animated.View style={styles.relateLottieWrapper}>
              <AnimatedLottieView
                autoPlay
                cacheComposition={false}
                source={require('@lottie/meme-swipe/relate.json')}
                style={styles.lottie}
              />
              <StyledText style={styles.reactionText} variant="h3">
                Relate
              </StyledText>
            </Animated.View>
          </GradientOverlay>
        </Animated.View>
      )}
      {/* Share overlay */}

      {/* Snooze overlay */}
      <Animated.View
        style={[
          styles.overlay,
          snoozeOverlayStyle,
          { zIndex: isVideo ? 1 : -1 },
        ]}
      >
        <GradientOverlay
          locations={[0, 0.25, 0.5, 1]}
          colors={[
            'rgba(255, 255, 255, 0.94)',
            'rgba(255, 220, 215, 0.94)',
            'rgba(247, 181, 172, 0.94)',
            'rgba(230, 133, 123, 0.94)',
          ]}
        >
          <View />
        </GradientOverlay>
      </Animated.View>

      {/* Schmooze overlay */}
      <Animated.View
        style={[
          styles.overlay,
          schmoozeOverlayStyle,
          { zIndex: isVideo ? 1 : -1 },
        ]}
      >
        <GradientOverlay
          locations={[0, 0.25, 0.5, 1]}
          colors={[
            'rgba(255, 255, 255, 0.94)',
            'rgba(220, 254, 240, 0.94)',
            'rgba(162, 227, 201, 0.94)',
            'rgba(122, 197, 160, 0.94)',
          ]}
        >
          <View />
        </GradientOverlay>
      </Animated.View>
      {/* Sliding Buttons Right Side Button - Initially Off-Screen*/}
      <Show when={isFirstCard}>
        <Animated.View
          style={[
            rightbuttonSlideStyle,
            {
              position: 'absolute',
              top: '50%',
              right: -BUTTON_VIEW_WIDTH,
              width: '100%',
              height: 60,
              marginTop: -30,
              zIndex: 2,
            },
          ]}
        >
          <View style={styles.schmoozeInsideWrape}>
            <Animated.View style={styles.schmoozeLottieWrapper}>
              <AnimatedLottieView
                autoPlay
                cacheComposition={false}
                source={require('@lottie/meme-swipe/lol.json')}
                style={styles.selectedLottie}
              />
              <StyledText style={styles.reactionText} variant={'h3'}>
                Lol
              </StyledText>
            </Animated.View>
          </View>
        </Animated.View>
      </Show>
      {/* Sliding Buttons Left Side Button - Initially Off-Screen*/}
      <Show when={isFirstCard}>
        <Animated.View
          style={[
            leftbuttonSlideStyle,
            {
              position: 'absolute',
              top: '50%',
              left: -BUTTON_VIEW_WIDTH * 2,
              width: BUTTON_VIEW_WIDTH,
              height: 60,
              marginTop: -30,
              zIndex: 2,
            },
          ]}
        >
          <View style={styles.snoozeWrape}>
            <View style={styles.snoozeInsideWrape}>
              <Animated.View style={styles.snoozeLottieWrapper}>
                <StyledText style={styles.reactionText} variant={'h3'}>
                  Meh
                </StyledText>
                <AnimatedLottieView
                  autoPlay
                  cacheComposition={false}
                  source={require('@lottie/meme-swipe/meh.json')}
                  style={styles.selectedLottie}
                />
              </Animated.View>
            </View>
          </View>
        </Animated.View>
      </Show>
    </View>
  );
};

export default CardContentOverlay;
