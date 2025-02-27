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

const timingConfig = { duration: 200 };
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
  xCutoff,
  yCutoff,
  onSwipe,
  isRelateDisabled,
}: Args) => {
  const translationX = useSharedValue(0);
  const translationY = useSharedValue(0);
  const doubleTapOffsetY = useSharedValue(0);
  const doubleTapOpacity = useSharedValue(0);

  const setSwipeHandlerData = useContext(SwipeHandlerProviderSetterContext);

  const triggerHapticFeedback = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  };

  const doubleTapGesture = Gesture.Tap()
    .numberOfTaps(2)
    .onEnd(() => {
      runOnJS(triggerHapticFeedback)();
      const animationEndCallback = (hasFinished: boolean) => {
        if (hasFinished && onSwipe) {
          runOnJS(onSwipe)('RELATE');
        }
      };
      doubleTapOpacity.value = withTiming(1, { duration: 600 });
      doubleTapOffsetY.value = withDelay(
        600,
        withTiming(-1000, { duration: 600 }, animationEndCallback)
      );
    });

  const swipeGesture = Gesture.Pan()
    .enabled(isEnabled)
    .onUpdate((e) => {
      translationX.value = e.translationX * 1.5;
      translationY.value = e.translationY;
    })
    .onStart(() => {
      if (setSwipeHandlerData)
        runOnJS(setSwipeHandlerData)({ isSwiping: true });
    })
    .onEnd(() => {
      if (setSwipeHandlerData)
        runOnJS(setSwipeHandlerData)({ isSwiping: false });
      const xDirection = Math.sign(translationX.value);
      const yDirection = Math.sign(translationY.value);
      const isBeyondXCutoff = Math.abs(translationX.value) > xCutoff;
      const isBeyondYCutoff = Math.abs(translationY.value) > yCutoff;

      const x = withSpring(0, springConfig);
      const y = withSpring(0, springConfig);

      translationX.value = x;
      translationY.value = y;

      /**
       * For horizontal actions ("SCHMOOZE" and "SNOOZE"), first let the animation
       * complete (card translation outside the screen) and then invoke the callback. This
       * is because the callback is expected to remove the swiped card from the data list.
       * (The callback may perform any other operation as well but those are not relevant
       * to this context)
       */
      if (isBeyondXCutoff) {
        const animationEndCallback = (hasFinished: boolean) => {
          if (hasFinished && onSwipe) {
            const action = xDirection > 0 ? 'SCHMOOZE' : 'SNOOZE';
            runOnJS(onSwipe)(action);
          }
        };

        translationX.value = withTiming(
          xDirection * SCREEN_WIDTH * 2,
          timingConfig,
          animationEndCallback
        );

        const yOffset = (translationY.value + 20) * 5;
        translationY.value = withTiming(yOffset, timingConfig);
      } else {
        /**
         * For vertical actions ("SHARE" and "BOOKMARK"), invoke the callbacks as soon as
         * possible if card crosses the cutoff.
         */
        if (isBeyondYCutoff && onSwipe && !isRelateDisabled) {
          const animationEndCallback = (hasFinished: boolean) => {
            if (hasFinished) {
              runOnJS(onSwipe)(yDirection > 0 ? 'SHARE' : 'RELATE');
            }
          };
          if (yDirection < 0)
            translationY.value = withTiming(
              yDirection * SCREEN_WIDTH * 2,
              { duration: 400 },
              animationEndCallback
            );
          else {
            translationX.value = withSpring(0, springConfig);
            translationY.value = withSpring(0, springConfig);
          }
        } else {
          // Restore card back to the center if cutoff is not crossed.
          translationX.value = withSpring(0, springConfig);
          translationY.value = withSpring(0, springConfig);
        }
      }
    });

  return {
    translationX,
    translationY,
    swipeGesture,
    doubleTapGesture,
    doubleTapOffsetY,
    doubleTapOpacity,
  };
};

export default useCardSwipeGesture;
