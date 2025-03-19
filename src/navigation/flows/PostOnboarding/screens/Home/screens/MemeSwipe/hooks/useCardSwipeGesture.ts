// import { Dimensions } from 'react-native';
// import { Gesture } from 'react-native-gesture-handler';
// import {
//   runOnJS,
//   useSharedValue,
//   withDelay,
//   withSpring,
//   withTiming,
// } from 'react-native-reanimated';
// import type { MemeSwipeAction } from '../types';
// import * as Haptics from 'expo-haptics';
// import { SwipeHandlerProviderSetterContext } from '../providers/SwipeHandlerProvider/SwipeHandlerProvider';
// import { useContext } from 'react';

// const SCREEN_WIDTH = Dimensions.get('screen').width;

// const timingConfig = { duration: 200 };
// const springConfig = {
//   stiffness: 120,
//   damping: 10,
//   mass: 0.5,
// };

// interface Args {
//   isEnabled: boolean;
//   xCutoff: number;
//   yCutoff: number;
//   onSwipe?: (action: MemeSwipeAction) => void;
//   isRelateDisabled?: boolean;
// }

// const useCardSwipeGesture = ({
//   isEnabled,
//   xCutoff,
//   yCutoff,
//   onSwipe,
//   isRelateDisabled,
// }: Args) => {
//   const translationX = useSharedValue(0);
//   const translationY = useSharedValue(0);
//   const doubleTapOffsetY = useSharedValue(0);
//   const doubleTapOpacity = useSharedValue(0);

//   const setSwipeHandlerData = useContext(SwipeHandlerProviderSetterContext);

//   const triggerHapticFeedback = () => {
//     Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
//   };

//   const doubleTapGesture = Gesture.Tap()
//     .numberOfTaps(2)
//     .onEnd(() => {
//       runOnJS(triggerHapticFeedback)();
//       const animationEndCallback = (hasFinished: boolean) => {
//         if (hasFinished && onSwipe) {
//           runOnJS(onSwipe)('RELATE');
//         }
//       };
//       doubleTapOpacity.value = withTiming(1, { duration: 600 });
//       doubleTapOffsetY.value = withDelay(
//         600,
//         withTiming(-1000, { duration: 600 }, animationEndCallback)
//       );
//     });

//   const swipeGesture = Gesture.Pan()
//     .enabled(isEnabled)
//     .onUpdate((e) => {
//       translationX.value = e.translationX * 1.5;
//       translationY.value = e.translationY;
//     })
//     .onStart(() => {
//       if (setSwipeHandlerData)
//         runOnJS(setSwipeHandlerData)({ isSwiping: true });
//     })
//     .onEnd(() => {
//       if (setSwipeHandlerData)
//         runOnJS(setSwipeHandlerData)({ isSwiping: false });
//       const xDirection = Math.sign(translationX.value);
//       const yDirection = Math.sign(translationY.value);
//       const isBeyondXCutoff = Math.abs(translationX.value) > xCutoff;
//       const isBeyondYCutoff = Math.abs(translationY.value) > yCutoff;

//       const x = withSpring(0, springConfig);
//       const y = withSpring(0, springConfig);

//       translationX.value = x;
//       translationY.value = y;

//       /**
//        * For horizontal actions ("SCHMOOZE" and "SNOOZE"), first let the animation
//        * complete (card translation outside the screen) and then invoke the callback. This
//        * is because the callback is expected to remove the swiped card from the data list.
//        * (The callback may perform any other operation as well but those are not relevant
//        * to this context)
//        */
//       if (isBeyondXCutoff) {
//         const animationEndCallback = (hasFinished: boolean) => {
//           if (hasFinished && onSwipe) {
//             const action = xDirection > 0 ? 'SCHMOOZE' : 'SNOOZE';
//             runOnJS(onSwipe)(action);
//           }
//         };

//         translationX.value = withTiming(
//           xDirection * SCREEN_WIDTH * 2,
//           timingConfig,
//           animationEndCallback
//         );

//         const yOffset = (translationY.value + 20) * 5;
//         translationY.value = withTiming(yOffset, timingConfig);
//       } else {
//         /**
//          * For vertical actions ("SHARE" and "BOOKMARK"), invoke the callbacks as soon as
//          * possible if card crosses the cutoff.
//          */
//         if (isBeyondYCutoff && onSwipe && !isRelateDisabled) {
//           const animationEndCallback = (hasFinished: boolean) => {
//             if (hasFinished) {
//               runOnJS(onSwipe)(yDirection > 0 ? 'SHARE' : 'RELATE');
//             }
//           };
//           if (yDirection < 0)
//             translationY.value = withTiming(
//               yDirection * SCREEN_WIDTH * 2,
//               { duration: 400 },
//               animationEndCallback
//             );
//           else {
//             translationX.value = withSpring(0, springConfig);
//             translationY.value = withSpring(0, springConfig);
//           }
//         } else {
//           // Restore card back to the center if cutoff is not crossed.
//           translationX.value = withSpring(0, springConfig);
//           translationY.value = withSpring(0, springConfig);
//         }
//       }
//     });

//   return {
//     translationX,
//     translationY,
//     swipeGesture,
//     doubleTapGesture,
//     doubleTapOffsetY,
//     doubleTapOpacity,
//   };
// };

// export default useCardSwipeGesture;

//==========>
// import { Dimensions } from 'react-native';
// import { Gesture } from 'react-native-gesture-handler';
// import {
//   runOnJS,
//   useSharedValue,
//   withDelay,
//   withSpring,
//   withTiming,
// } from 'react-native-reanimated';
// import * as Haptics from 'expo-haptics';
// import { useContext } from 'react';
// import { SwipeHandlerProviderSetterContext } from '../providers/SwipeHandlerProvider/SwipeHandlerProvider';
// import { MemeSwipeAction } from '../types';

// const SCREEN_WIDTH = Dimensions.get('screen').width;
// const SCREEN_HEIGHT = Dimensions.get('screen').height;
// const SWIPE_THRESHOLD_X = SCREEN_WIDTH * 0.34; // 30% of width
// const SWIPE_THRESHOLD_Y = SCREEN_HEIGHT * 0.25; // 30% of height

// const springConfig = {
//   stiffness: 120,
//   damping: 10,
//   mass: 0.5,
// };

// interface Args {
//   isEnabled: boolean;
//   xCutoff: number;
//   yCutoff: number;
//   onSwipe?: (action: MemeSwipeAction) => void;
//   isRelateDisabled?: boolean;
//   onThresholdReached: (direction: 'LEFT' | 'RIGHT' | 'UP') => void;
// }

// const useCardSwipeGesture = ({
//   isEnabled,
//   onThresholdReached,
//   onSwipe,
// }: Args) => {
//   const translationX = useSharedValue(0);
//   const translationY = useSharedValue(0);
//   const doubleTapOffsetY = useSharedValue(0);
//   const doubleTapOpacity = useSharedValue(0);
//   const hasTriggeredHaptic = useSharedValue(false);

//   const setSwipeHandlerData = useContext(SwipeHandlerProviderSetterContext);

//   const triggerHapticFeedback = () => {
//     Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
//   };

//   const doubleTapGesture = Gesture.Tap()
//     .numberOfTaps(2)
//     .onEnd(() => {
//       runOnJS(triggerHapticFeedback)();
//       const animationEndCallback = (hasFinished: boolean) => {
//         if (hasFinished && onSwipe) {
//           runOnJS(onSwipe)('RELATE');
//         }
//       };
//       doubleTapOpacity.value = withTiming(1, { duration: 600 });
//       doubleTapOffsetY.value = withDelay(
//         600,
//         withTiming(-1000, { duration: 600 }, animationEndCallback)
//       );
//     });

//   const swipeGesture = Gesture.Pan()
//     .enabled(isEnabled)
//     .onUpdate((e) => {
//       let newX = e.translationX;
//       let newY = e.translationY;

//       // Constrain movement to 30% of width/height
//       if (Math.abs(newX) > SWIPE_THRESHOLD_X)
//         newX = SWIPE_THRESHOLD_X * Math.sign(newX);
//       if (newY < -SWIPE_THRESHOLD_Y) newY = -SWIPE_THRESHOLD_Y; // Only allow UP swipe

//       translationX.value = newX;
//       translationY.value = newY;

//       // Trigger haptic feedback once at the threshold
//       if (!hasTriggeredHaptic.value) {
//         if (Math.abs(newX) >= SWIPE_THRESHOLD_X || newY <= -SWIPE_THRESHOLD_Y) {
//           runOnJS(triggerHapticFeedback)();
//           hasTriggeredHaptic.value = true;
//           runOnJS(onThresholdReached)(
//             newX < 0 ? 'LEFT' : newX > 0 ? 'RIGHT' : 'UP'
//           );
//         }
//       }
//     })
//     .onStart(() => {
//       hasTriggeredHaptic.value = false;
//       if (setSwipeHandlerData)
//         runOnJS(setSwipeHandlerData)({ isSwiping: true });
//     })
//     .onEnd(() => {
//       if (setSwipeHandlerData)
//         runOnJS(setSwipeHandlerData)({ isSwiping: false });

//       // Reset the position smoothly
//       translationX.value = withSpring(0, springConfig);
//       translationY.value = withSpring(0, springConfig);
//     });

//   return {
//     translationX,
//     translationY,
//     swipeGesture,
//     doubleTapGesture,
//     doubleTapOffsetY,
//     doubleTapOpacity,
//   };
// };

// export default useCardSwipeGesture;
//====>>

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
const SWIPE_THRESHOLD_X = SCREEN_WIDTH * 0.25; // 30% of width
const SWIPE_THRESHOLD_Y = SCREEN_HEIGHT * 0.15; // 30% of height
const EXIT_DISTANCE_X = SCREEN_WIDTH * 1.5; // Moves card completely out
const EXIT_DISTANCE_Y = SCREEN_HEIGHT * 1.5; // Moves card completely out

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
  // xCutoff,
  // yCutoff,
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
    .onStart(() => {
      hasTriggeredHaptic.value = false;
      isHorizontalSwipe.value = false;
      isVerticalSwipe.value = false;
      if (setSwipeHandlerData)
        runOnJS(setSwipeHandlerData)({ isSwiping: true });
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
  };
};

export default useCardSwipeGesture;
