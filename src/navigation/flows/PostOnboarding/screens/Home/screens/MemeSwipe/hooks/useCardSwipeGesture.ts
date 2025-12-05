import {
  runOnJS,
  useSharedValue,
  withDelay,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import { Dimensions } from 'react-native';
import { Gesture } from 'react-native-gesture-handler';
import type { MemeSwipeAction } from '../types';
import { SwipeHandlerProviderSetterContext } from '../providers/SwipeHandlerProvider/SwipeHandlerProvider';
import { useContext } from 'react';

const SCREEN_WIDTH = Dimensions.get('screen').width;
const SCREEN_HEIGHT = Dimensions.get('screen').height;
const SWIPE_THRESHOLD_X = SCREEN_WIDTH * 0.1;
const SWIPE_THRESHOLD_Y = 30;
const EXIT_DISTANCE_X = SCREEN_WIDTH * 1.5;
const EXIT_DISTANCE_Y = SCREEN_HEIGHT * 1.5;

const timingConfig = { duration: 300 };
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
    //NOTE: Removed haptic on 19 Nov 2025
    // Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Soft);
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
      'worklet';
      let newX = e.translationX;
      let newY = e.translationY > 0 ? 0 : e.translationY; // Block downward swipe immediately

      // Early direction detection with fewer calculations
      const absX = Math.abs(newX);
      const absY = Math.abs(newY);

      // Fix direction detection - allow vertical swipe detection when there's upward movement
      if (!isHorizontalSwipe.value && !isVerticalSwipe.value) {
        if (absX > absY && absX > 5) {
          // Reduced threshold for horizontal detection
          isHorizontalSwipe.value = true;
        } else if (absY >= absX && newY < -5) {
          // More sensitive vertical detection
          isVerticalSwipe.value = true;
        }
      }

      // Optimize movement restrictions with fewer conditionals
      if (isHorizontalSwipe.value) {
        newY = 0;
        if (absX > SWIPE_THRESHOLD_X) {
          newX = SWIPE_THRESHOLD_X * (newX > 0 ? 1 : -1);
        }
      } else if (isVerticalSwipe.value) {
        newX = 0;
        if (newY < -SWIPE_THRESHOLD_Y) {
          newY = -SWIPE_THRESHOLD_Y;
        }
      }

      translationX.value = newX;
      translationY.value = newY;

      // Optimize haptic trigger check
      if (
        !hasTriggeredHaptic.value &&
        (absX >= SWIPE_THRESHOLD_X || newY <= -SWIPE_THRESHOLD_Y)
      ) {
        hasTriggeredHaptic.value = true;
        runOnJS(triggerHapticFeedback)();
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
        // For upward swipe (negative Y), trigger RELATE action
        if (yDirection < 0) {
          const animationEndCallback = (hasFinished: boolean) => {
            if (hasFinished) {
              runOnJS(onSwipe)('RELATE');
            }
          };

          translationY.value = withTiming(
            yDirection * EXIT_DISTANCE_Y,
            timingConfig,
            animationEndCallback
          );
        } else {
          // This shouldn't happen since we block downward swipes, but reset if it does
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
