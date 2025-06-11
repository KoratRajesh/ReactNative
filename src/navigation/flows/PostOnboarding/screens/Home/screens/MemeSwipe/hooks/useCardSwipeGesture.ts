import { Dimensions } from 'react-native';
import { Gesture } from 'react-native-gesture-handler';
import {
  runOnJS,
  useSharedValue,
  withDelay,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import type { MemeSwipeAction } from '../types';
import * as Haptics from 'expo-haptics';
import { SwipeHandlerProviderSetterContext } from '../providers/SwipeHandlerProvider/SwipeHandlerProvider';
import { useContext } from 'react';

const SCREEN_WIDTH = Dimensions.get('screen').width;
const SCREEN_HEIGHT = Dimensions.get('screen').height;
const SWIPE_THRESHOLD_X = SCREEN_WIDTH * 0.2;
const SWIPE_THRESHOLD_Y = 60;
const EXIT_DISTANCE_X = SCREEN_WIDTH * 1.5;
const EXIT_DISTANCE_Y = SCREEN_HEIGHT * 1.5;

const timingConfig = { duration: 500 };
const springConfig = {
  stiffness: 120,
  damping: 10,
  mass: 0.5,
};

interface Args {
  isEnabled: boolean;
  xCutoff: number;
  yCutoff: number;
  onSwipe?: (action: MemeSwipeAction) => void;
  isRelateDisabled?: boolean;
}

const useCardSwipeGesture = ({
  isEnabled,
  onSwipe,
  isRelateDisabled,
}: Args) => {
  const translationX = useSharedValue(0);
  const translationY = useSharedValue(0);
  const doubleTapOffsetY = useSharedValue(0);
  const doubleTapOpacity = useSharedValue(0);

  const hasTriggeredHaptic = useSharedValue(false);
  const isHorizontalSwipe = useSharedValue(false);
  const isVerticalSwipe = useSharedValue(false);
  const setSwipeHandlerData = useContext(SwipeHandlerProviderSetterContext);

  const isAnimating = useSharedValue(false);

  const triggerSwipeLeft = () => {
    if (isAnimating.value) return;
    isAnimating.value = true;
    translationX.value = withTiming(
      -SWIPE_THRESHOLD_X,
      { duration: 400 },
      (thresholdReached) => {
        if (thresholdReached) {
          runOnJS(triggerHapticFeedback)();
          translationX.value = withTiming(
            -EXIT_DISTANCE_X,
            { duration: 100 },
            (hasFinished) => {
              if (hasFinished) {
                isAnimating.value = false;
                if (onSwipe) runOnJS(onSwipe)('SNOOZE');
                translationX.value = withDelay(
                  1000,
                  withSpring(0, springConfig)
                );
              }
            }
          );
        }
      }
    );
  };

  const triggerSwipeRight = () => {
    if (isAnimating.value) return;
    isAnimating.value = true;

    translationX.value = withTiming(
      SWIPE_THRESHOLD_X,
      { duration: 400 },
      (thresholdReached) => {
        if (thresholdReached) {
          runOnJS(triggerHapticFeedback)();
          translationX.value = withTiming(
            EXIT_DISTANCE_X,
            { duration: 100 },
            (hasFinished) => {
              if (hasFinished) {
                isAnimating.value = false;
                if (onSwipe) runOnJS(onSwipe)('SCHMOOZE');
                translationX.value = withDelay(
                  1000,
                  withSpring(0, springConfig)
                );
              }
            }
          );
        }
      }
    );
  };

  const triggerSwipeTop = () => {
    if (isAnimating.value || isRelateDisabled) return;
    isAnimating.value = true;
    translationY.value = withTiming(
      -SWIPE_THRESHOLD_Y,
      { duration: 400 },
      (thresholdReached) => {
        if (thresholdReached) {
          runOnJS(triggerHapticFeedback)();
          translationY.value = withTiming(
            -EXIT_DISTANCE_Y,
            { duration: 100 },
            (hasFinished) => {
              if (hasFinished) {
                isAnimating.value = false;
                if (onSwipe) runOnJS(onSwipe)('RELATE');
                translationY.value = withDelay(
                  1000,
                  withSpring(0, springConfig)
                );
              }
            }
          );
        }
      }
    );
  };

  const triggerHapticFeedback = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  };

  const doubleTapGesture = Gesture.Tap()
    .numberOfTaps(2)
    .onEnd(() => {
      if (isAnimating.value || isRelateDisabled) return;
      isAnimating.value = true;
      translationY.value = withTiming(
        -SWIPE_THRESHOLD_Y,
        { duration: 400 },
        (thresholdReached) => {
          if (thresholdReached) {
            runOnJS(triggerHapticFeedback)();
            translationY.value = withTiming(
              -EXIT_DISTANCE_Y,
              { duration: 100 },
              (hasFinished) => {
                if (hasFinished) {
                  isAnimating.value = false;
                  if (onSwipe) runOnJS(onSwipe)('RELATE');
                  translationY.value = withDelay(
                    400,
                    withSpring(0, springConfig)
                  );
                }
              }
            );
          }
        }
      );
    });

  const swipeGesture = Gesture.Pan()
    .enabled(isEnabled)
    .onStart(() => {
      hasTriggeredHaptic.value = false;
      isHorizontalSwipe.value = false;
      isVerticalSwipe.value = false;
      if (setSwipeHandlerData)
        runOnJS(setSwipeHandlerData)({ isSwiping: true });
    })
    .onUpdate((e) => {
      let newX = e.translationX;
      let newY = e.translationY;

      // **Block downward swipe from the start**
      if (newY > 0) {
        newY = 0; // ✅ Completely restrict downward movement
      }
      // Detect initial direction
      if (!isHorizontalSwipe.value && !isVerticalSwipe.value) {
        if (Math.abs(newX) > Math.abs(newY)) {
          isHorizontalSwipe.value = true; // Lock to horizontal swipe
        } else if (newY < 0) {
          isVerticalSwipe.value = true; // Lock to upward swipe
        }
      }

      // **Restrict movement based on detected swipe type**
      if (isHorizontalSwipe.value) {
        newY = 0; // No vertical movement when swiping left/right
        if (Math.abs(newX) > SWIPE_THRESHOLD_X)
          newX = SWIPE_THRESHOLD_X * Math.sign(newX);
      } else if (isVerticalSwipe.value) {
        newX = 0; // No horizontal movement when swiping up
        newY = Math.min(newY, 0); // ✅ Prevent moving down (only allow negative values)
        if (newY < -SWIPE_THRESHOLD_Y) newY = -SWIPE_THRESHOLD_Y; // Cap upward swipe limit
      }

      translationX.value = newX;
      translationY.value = newY;

      // **Trigger haptic feedback at threshold**
      if (
        !hasTriggeredHaptic.value &&
        (Math.abs(newX) >= SWIPE_THRESHOLD_X || newY <= -SWIPE_THRESHOLD_Y)
      ) {
        runOnJS(triggerHapticFeedback)();
        hasTriggeredHaptic.value = true;
      }
    })
    .onEnd(() => {
      if (setSwipeHandlerData)
        runOnJS(setSwipeHandlerData)({ isSwiping: false });
      const xDirection = Math.sign(translationX.value);
      const yDirection = Math.sign(translationY.value);
      const isBeyondXCutoff = Math.abs(translationX.value) >= SWIPE_THRESHOLD_X;
      const isBeyondYCutoff = Math.abs(translationY.value) >= SWIPE_THRESHOLD_Y;
      if (isBeyondXCutoff) {
        const animationEndCallback = (hasFinished: boolean) => {
          if (hasFinished && onSwipe) {
            const action = xDirection > 0 ? 'SCHMOOZE' : 'SNOOZE';
            runOnJS(onSwipe)(action);
          }
        };

        translationX.value = withTiming(
          xDirection * EXIT_DISTANCE_X,
          timingConfig,
          animationEndCallback
        );

        translationY.value = withTiming(translationY.value * 0.5, timingConfig);
      } else if (isBeyondYCutoff && onSwipe && !isRelateDisabled) {
        const animationEndCallback = (hasFinished: boolean) => {
          if (hasFinished) {
            runOnJS(onSwipe)(yDirection > 0 ? 'SHARE' : 'RELATE');
          }
        };

        if (yDirection < 0) {
          translationY.value = withTiming(
            yDirection * EXIT_DISTANCE_Y,
            timingConfig,
            animationEndCallback
          );
        } else {
          translationX.value = withSpring(0, springConfig);
          translationY.value = withSpring(0, springConfig);
        }
      } else {
        // Reset back if threshold not reached
        translationX.value = withSpring(0, springConfig);
        translationY.value = withSpring(0, springConfig);
      }
    });

  return {
    translationX,
    translationY,
    swipeGesture,
    doubleTapGesture,
    doubleTapOffsetY,
    doubleTapOpacity,
    triggerSwipeLeft,
    triggerSwipeRight,
    triggerSwipeTop,
  };
};

export default useCardSwipeGesture;
