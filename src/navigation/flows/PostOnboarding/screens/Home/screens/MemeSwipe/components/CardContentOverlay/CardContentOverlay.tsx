import { FlatList, View } from 'react-native';
import Animated, {
  interpolate,
  runOnJS,
  useAnimatedReaction,
  useAnimatedStyle,
  useDerivedValue,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { Show, StyledText } from '@components';
import GradientOverlay from '../GradientOverlay';

import { useCardOffset } from '../../providers';

import styles from './styles';
import { colors } from '@foundation';
import AnimatedLottieView from 'lottie-react-native';

import type { Props } from './types';
import { useEffect, useState } from 'react';

const ANIMATION_CUTOFF = 0;

const CardContentOverlay = ({
  children,
  swipeCutoffX,
  swipeCutoffY,
  hideRelate,
  isVideo,
  isFirstCard,
}: Props) => {
  const { offsetX, offsetY, doubleTapOpacity, isInsideSwipUp } =
    useCardOffset();

  const BUTTON_VIEW_WIDTH = 144;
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

  const [snoozeCringeSelected, setSnoozeCringeSelected] = useState(false);
  const [schmoozeWowSelected, setSchmoozeWowSelected] = useState(false);

  // Shared values for smooth transition
  const snoozeCringeTransition = useSharedValue(0);
  const schmoozeWowTransition = useSharedValue(0);

  // Set transitions smoothly
  useEffect(() => {
    snoozeCringeTransition.value = withTiming(snoozeCringeSelected ? 1 : 0, {
      duration: 300,
    });
    schmoozeWowTransition.value = withTiming(schmoozeWowSelected ? 1 : 0, {
      duration: 300,
    });
  }, [
    snoozeCringeTransition,
    schmoozeWowTransition,
    snoozeCringeSelected,
    schmoozeWowSelected,
  ]);

  const isSwipeUpTriggered = useDerivedValue(() => isInsideSwipUp.value);
  useAnimatedReaction(
    () => isSwipeUpTriggered.value,
    (newValue, prevValue) => {
      if (newValue !== prevValue) {
        runOnJS(setSnoozeCringeSelected)(newValue);
        runOnJS(setSchmoozeWowSelected)(newValue);
      }
    }
  );

  const leftbuttonSlideStyle = useAnimatedStyle(() => {
    return {
      transform: [
        {
          translateX: interpolate(
            -(offsetX.value * 1.26),
            [-swipeCutoffX, 0],
            [0, BUTTON_VIEW_WIDTH]
          ),
        },
      ],
    };
  });

  const rightbuttonSlideStyle = useAnimatedStyle(() => {
    return {
      transform: [
        {
          translateX: interpolate(
            offsetX.value * 1.26,
            [0, swipeCutoffX],
            [0, -BUTTON_VIEW_WIDTH]
          ),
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
      [isVideo ? 1 : 0.35, 1]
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
          colors={
            snoozeCringeSelected
              ? [
                  'rgba(255, 255, 255, 0.94)',
                  'rgba(222, 144, 133, 0.94)',
                  'rgba(208, 105, 91, 0.94)',
                  'rgba(202, 86, 80, 0.94)',
                ]
              : [
                  'rgba(255, 255, 255, 0.94)',
                  'rgba(255, 220, 215, 0.94)',
                  'rgba(247, 181, 172, 0.94)',
                  'rgba(230, 133, 123, 0.94)',
                ]
          }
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
          colors={
            schmoozeWowSelected
              ? [
                  'rgba(255, 255, 255, 0.94)',
                  'rgba(158, 235, 200, 0.94)',
                  'rgba(91, 208, 157, 0.94)',
                  'rgba(68, 165, 118, 0.94)',
                ]
              : [
                  'rgba(255, 255, 255, 0.94)',
                  'rgba(220, 254, 240, 0.94)',
                  'rgba(162, 227, 201, 0.94)',
                  'rgba(122, 197, 160, 0.94)',
                ]
          }
        >
          <View />
        </GradientOverlay>
      </Animated.View>
      {/* Sliding Buttons */}
      <Show when={isFirstCard}>
        {/* Right Side Button - Initially Off-Screen */}
        <Animated.View
          style={[
            rightbuttonSlideStyle,
            {
              position: 'absolute',
              top: '50%',
              right: -BUTTON_VIEW_WIDTH,
              marginTop: -(BUTTON_VIEW_WIDTH / 2),
              zIndex: 2,
            },
          ]}
        >
          <View style={styles.schmoozeWrape}>
            <View style={styles.schmoozeInsideWrape}>
              <Animated.View
                style={[
                  styles.schmoozeLottieWrapper,
                  schmoozeWowSelected
                    ? styles.schmoozeSelectedLottieWrap
                    : styles.schmoozeUnselectedLottieWrap,
                ]}
              >
                <AnimatedLottieView
                  autoPlay
                  cacheComposition={false}
                  source={require('@lottie/meme-swipe/wow.json')}
                  style={
                    schmoozeWowSelected ? styles.selectedLottie : styles.lottie
                  }
                />
                <StyledText
                  style={styles.reactionText}
                  variant={schmoozeWowSelected ? 'h3' : 'b2-m'}
                >
                  Wow
                </StyledText>
              </Animated.View>
              <Animated.View
                style={[
                  styles.schmoozeLottieWrapper,
                  schmoozeWowSelected
                    ? styles.schmoozeUnselectedLottieWrap
                    : styles.schmoozeSelectedLottieWrap,
                ]}
              >
                <AnimatedLottieView
                  autoPlay
                  cacheComposition={false}
                  source={require('@lottie/meme-swipe/lol.json')}
                  style={
                    schmoozeWowSelected ? styles.lottie : styles.selectedLottie
                  }
                />
                <StyledText
                  style={styles.reactionText}
                  variant={schmoozeWowSelected ? 'b2-m' : 'h3'}
                >
                  Lol
                </StyledText>
              </Animated.View>
            </View>
            <CustomSlider
              fillColor="#20905A"
              isFilled={schmoozeWowSelected}
              unfillColor="#C0EEDE"
            />
          </View>
        </Animated.View>
      </Show>
      {/* Sliding Buttons */}
      <Show when={isFirstCard}>
        {/* Left Side Button - Initially Off-Screen */}
        <Animated.View
          style={[
            leftbuttonSlideStyle,
            {
              position: 'absolute',
              top: '50%',
              left: -BUTTON_VIEW_WIDTH * 2,
              marginTop: -(BUTTON_VIEW_WIDTH / 2),
              zIndex: 2,
            },
          ]}
        >
          <View style={styles.snoozeWrape}>
            <CustomSlider
              fillColor="#EA3822"
              isFilled={snoozeCringeSelected}
              unfillColor="#FED6D1"
            />
            <View style={styles.snoozeInsideWrape}>
              <Animated.View
                style={[
                  styles.snoozeLottieWrapper,
                  snoozeCringeSelected
                    ? styles.snoozeSelectedLottieWrap
                    : styles.snoozeUnselectedLottieWrap,
                ]}
              >
                <StyledText
                  style={styles.reactionText}
                  variant={snoozeCringeSelected ? 'h3' : 'b2-m'}
                >
                  Cringe
                </StyledText>
                <AnimatedLottieView
                  autoPlay
                  cacheComposition={false}
                  source={require('@lottie/meme-swipe/cringe.json')}
                  style={
                    snoozeCringeSelected ? styles.selectedLottie : styles.lottie
                  }
                />
              </Animated.View>
              <Animated.View
                style={[
                  styles.snoozeLottieWrapper,
                  snoozeCringeSelected
                    ? styles.snoozeUnselectedLottieWrap
                    : styles.snoozeSelectedLottieWrap,
                ]}
              >
                <StyledText
                  style={styles.reactionText}
                  variant={snoozeCringeSelected ? 'b2-m' : 'h3'}
                >
                  Meh
                </StyledText>
                <AnimatedLottieView
                  autoPlay
                  cacheComposition={false}
                  source={require('@lottie/meme-swipe/meh.json')}
                  style={
                    snoozeCringeSelected ? styles.lottie : styles.selectedLottie
                  }
                />
              </Animated.View>
            </View>
          </View>
        </Animated.View>
      </Show>
    </View>
  );
};

const DATA = Array(20).fill(null);
const objectHeight = 144;

interface CustomSliderProps {
  isFilled?: boolean;
  fillColor?: string;
  unfillColor?: string;
}

const CustomSlider = ({
  isFilled = false,
  fillColor = colors.red,
  unfillColor = colors.background.arcticBlue,
}: CustomSliderProps) => (
  <View style={[styles.sliderContainer, { height: objectHeight }]}>
    <FlatList
      contentContainerStyle={styles.sliderList}
      data={DATA}
      keyExtractor={(_, index) => index.toString()}
      renderItem={({ index }) => (
        <View
          style={[
            styles.sliderItem,
            {
              backgroundColor:
                isFilled || index >= DATA.length / 2 ? fillColor : unfillColor,
            },
          ]}
        />
      )}
    />
  </View>
);

export default CardContentOverlay;
