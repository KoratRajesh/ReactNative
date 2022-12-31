import { Dimensions } from 'react-native';
import { Gesture } from 'react-native-gesture-handler';
import {
  runOnJS,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

const SCREEN_WIDTH = Dimensions.get('screen').width;
const SCREEN_HEIGHT = Dimensions.get('screen').height;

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
  onSwipe?: (action: 'SCHMOOZE' | 'SNOOZE' | 'SUPERLIKE') => void;
}

const useCardSwipeGesture = ({
  isEnabled,
  xCutoff,
  yCutoff,
  onSwipe,
}: Args) => {
  const translationX = useSharedValue(0);
  const translationY = useSharedValue(0);

  const swipeGesture = Gesture.Pan()
    .enabled(isEnabled)
    .onUpdate((e) => {
      translationX.value = e.translationX;
      translationY.value = e.translationY;
    })
    .onEnd(() => {
      const xDirection = Math.sign(translationX.value);
      const isBeyondXCutoff = Math.abs(translationX.value) > xCutoff;
      const isBeyondYCutoff = translationY.value < -1 * yCutoff;

      const x = withSpring(0, springConfig);
      const y = withSpring(0, springConfig);

      translationX.value = x;
      translationY.value = y;

      // When cutoff is crossed, timing based animations are used so that the user waits
      // only for a stipulated amount of time to see the next card. In cases where the
      // card lies within cutoff, spring based animation is used that makes the card
      // appear as if it stretched back to its original position.
      if (isBeyondYCutoff) {
        // Only translate X if moved from origin.
        const isXTranslated = translationX.value > 0;
        if (isXTranslated) {
          const xOffset = translationX.value;
          translationX.value = withTiming(xOffset * 2, timingConfig);
        }

        const yOffset = translationY.value;
        translationY.value = withTiming(
          yOffset - SCREEN_HEIGHT,
          timingConfig,
          (hasFinished) => {
            if (hasFinished && onSwipe) {
              runOnJS(onSwipe)('SUPERLIKE');
            }
          }
        );
      }
      // For cases when meme is SCHMOOZED or SNOOZED.
      else if (isBeyondXCutoff) {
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

        const yOffset = translationY.value + 20;
        translationY.value = withTiming(yOffset, timingConfig);
      }
      // Restore meme back to the center if cutoff is not crossed.
      else {
        translationX.value = withSpring(0, springConfig);
        translationY.value = withSpring(0, springConfig);
      }
    });

  return {
    translationX,
    translationY,
    swipeGesture,
  };
};

export { useCardSwipeGesture };
