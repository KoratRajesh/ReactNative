import { Show, StyledText } from '@components';
import { dimensions } from '@foundation';
import AnimatedLottieView from 'lottie-react-native';
import { View } from 'react-native';
import Animated, {
  interpolate,
  useAnimatedStyle,
} from 'react-native-reanimated';
import { useCardOffset } from '../../providers';
import GradientOverlay from '../GradientOverlay';
import styles from './styles';
import type { Props } from './types';

const ANIMATION_CUTOFF = 0;
const LEFT_BUTTON_WIDTH = 136;
const RIGHT_BUTTON_WIDTH = 126;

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
    return {
      transform: [
        {
          translateX: progress * (LEFT_BUTTON_WIDTH * 2),
        },
      ],
    };
  });

  const rightbuttonSlideStyle = useAnimatedStyle(() => {
    const progress = Math.min(Math.max(offsetX.value / swipeCutoffX, 0), 1);
    return {
      transform: [
        {
          translateX: -progress * (RIGHT_BUTTON_WIDTH * 2),
        },
      ],
    };
  });

  const contentOpacityStyle = useAnimatedStyle(() => {
    const horizontalOpacity = interpolate(
      Math.abs(offsetX.value),
      [0, swipeCutoffX],
      [1, isVideo ? 1 : 0.06]
    );
    const verticalOpacity = interpolate(
      Math.abs(offsetY.value),
      [swipeCutoffY, 0],
      [isVideo ? 1 : 0.06, 1]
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
            locations={[0, 0.5, 1]}
            colors={[
              'rgba(205, 221, 239, 0.94)', // #CDDDEF
              'rgba(140, 177, 217, 0.94)', // #8CB1D9
              'rgba(86, 137, 192, 0.94)', // #5689C0
            ]}
          >
            <Animated.View style={styles.relateLottieWrapper}>
              <AnimatedLottieView
                autoPlay
                cacheComposition
                hardwareAccelerationAndroid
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
          locations={[0, 0.5, 1]}
          colors={[
            'rgba(252, 205, 199, 0.94)', // #FCCDC7
            'rgba(236, 156, 146, 0.94)', // #EC9C92
            'rgba(212, 107, 96, 0.94)', // #D46B60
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
          locations={[0, 0.5, 1]}
          colors={[
            'rgba(173, 230, 207, 0.94)', // #ADE6CF
            'rgba(156, 224, 197, 0.94)', // #9CE0C5
            'rgba(88, 165, 128, 0.94)', // #58A580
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
              right: -RIGHT_BUTTON_WIDTH * 1.5,
              width: RIGHT_BUTTON_WIDTH,
              height: dimensions[15],
              marginTop: -30,
              zIndex: 2,
            },
          ]}
        >
          <View style={styles.schmoozeWrape}>
            <Animated.View
              style={[
                styles.schmoozeLottieWrapper,
                styles.reactionLottieWrapper,
              ]}
            >
              <AnimatedLottieView
                autoPlay
                cacheComposition
                hardwareAccelerationAndroid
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
              left: -LEFT_BUTTON_WIDTH * 1.5,
              width: LEFT_BUTTON_WIDTH,
              height: dimensions[15],
              marginTop: -30,
              zIndex: 2,
            },
          ]}
        >
          <View style={styles.snoozeWrape}>
            <Animated.View
              style={[styles.snoozeLottieWrapper, styles.reactionLottieWrapper]}
            >
              <StyledText style={styles.reactionText} variant={'h3'}>
                Meh
              </StyledText>
              <AnimatedLottieView
                autoPlay
                cacheComposition
                hardwareAccelerationAndroid
                source={require('@lottie/meme-swipe/meh.json')}
                style={styles.selectedLottie}
              />
            </Animated.View>
          </View>
        </Animated.View>
      </Show>
    </View>
  );
};

export default CardContentOverlay;
