// import {
//   SharedValue,
//   useAnimatedStyle,
//   runOnJS,
// } from 'react-native-reanimated';
// import { Dimensions } from 'react-native';

// const SCREEN_WIDTH = Dimensions.get('screen').width;
// const SCREEN_HEIGHT = Dimensions.get('screen').height;
// const SWIPE_THRESHOLD_X = SCREEN_WIDTH * 0.3; // 30% of width
// const SWIPE_THRESHOLD_Y = SCREEN_HEIGHT * 0.3; // 30% of height

// interface Args {
//   translationX: SharedValue<number>;
//   translationY: SharedValue<number>;
//   onHorizontalThresholdReached: () => void; // Trigger when horizontal swipe is 30%
//   onVerticalSwipe: (swipedUp: boolean) => void; // Detect bottom-to-top swipe
// }

// const useCardSwipeStyle = ({
//   translationX,
//   translationY,
//   onHorizontalThresholdReached,
//   onVerticalSwipe,
// }: Args) => {
//   const cardStyle = useAnimatedStyle(() => {
//     // Detect horizontal swipe crossing threshold
//     if (Math.abs(translationX.value) > SWIPE_THRESHOLD_X) {
//       runOnJS(onHorizontalThresholdReached)();
//     }

//     // Detect bottom-to-top swipe
//     if (translationY.value < -SWIPE_THRESHOLD_Y) {
//       runOnJS(onVerticalSwipe)(true); // Swiped Up
//     }

//     return {
//       transform: [
//         { translateX: translationX.value }, // Allow horizontal movement
//         { translateY: translationY.value }, // Allow bottom-to-top movement
//       ],
//     };
//   });

//   return cardStyle;
// };

// export default useCardSwipeStyle;

// import {
//   SharedValue,
//   useAnimatedStyle,
//   runOnJS,
// } from 'react-native-reanimated';
// import { Dimensions } from 'react-native';

// const SCREEN_WIDTH = Dimensions.get('screen').width;
// const SCREEN_HEIGHT = Dimensions.get('screen').height;
// const SWIPE_THRESHOLD_X = SCREEN_WIDTH * 0.1; // 20% of width
// const SWIPE_THRESHOLD_Y = SCREEN_HEIGHT * 0.1; // 20% of height

// interface Args {
//   translationX: SharedValue<number>;
//   translationY: SharedValue<number>;
//   onHorizontalThresholdReached: () => void; // Trigger when horizontal swipe is 30%
//   onVerticalSwipe: (swipedUp: boolean) => void; // Detect bottom-to-top swipe
// }

// const useCardSwipeStyle = ({
//   translationX,
//   translationY,
//   onHorizontalThresholdReached,
//   onVerticalSwipe,
// }: Args) => {
//   const cardStyle = useAnimatedStyle(() => {
//     // Prevent left/right swipe if vertical swipe has passed 40px threshold
//     if (Math.abs(translationY.value) > 40) {
//       translationX.value = 0; // Restrict horizontal movement
//     }

//     // Prevent up/down swipe if horizontal swipe has passed 30% threshold
//     if (Math.abs(translationX.value) > SWIPE_THRESHOLD_X) {
//       translationY.value = 0; // Restrict vertical movement
//     }

//     // Detect horizontal swipe crossing threshold
//     if (Math.abs(translationX.value) > SWIPE_THRESHOLD_X) {
//       runOnJS(onHorizontalThresholdReached)();
//     }

//     // Detect bottom-to-top swipe
//     if (translationY.value < -SWIPE_THRESHOLD_Y) {
//       runOnJS(onVerticalSwipe)(true); // Swiped Up
//     }

//     return {
//       transform: [
//         { translateX: translationX.value }, // Allow horizontal movement
//         { translateY: translationY.value }, // Allow bottom-to-top movement
//       ],
//     };
//   });

//   return cardStyle;
// };

// export default useCardSwipeStyle;

// import {
//   SharedValue,
//   useAnimatedStyle,
//   runOnJS,
// } from 'react-native-reanimated';
// import { Dimensions } from 'react-native';

// const SCREEN_WIDTH = Dimensions.get('screen').width;
// const SCREEN_HEIGHT = Dimensions.get('screen').height;
// const SWIPE_THRESHOLD_X = SCREEN_WIDTH * 0.1; // 10% of width
// const SWIPE_THRESHOLD_Y = SCREEN_HEIGHT * 0.1; // 10% of height
// const HORIZONTAL_BLOCK_THRESHOLD = 10; // Block vertical movement if swiped >10px horizontally
// const VERTICAL_BLOCK_THRESHOLD = 20; // Block horizontal movement if swiped >20px vertically

// interface Args {
//   translationX: SharedValue<number>;
//   translationY: SharedValue<number>;
//   onHorizontalThresholdReached: () => void;
//   onVerticalSwipe: (swipedUp: boolean) => void;
// }

// const useCardSwipeStyle = ({
//   translationX,
//   translationY,
//   onHorizontalThresholdReached,
//   onVerticalSwipe,
// }: Args) => {
//   const cardStyle = useAnimatedStyle(() => {
//     // 🚨 Restrict horizontal movement if vertical displacement is more than 20 pixels (lifted up)
//     if (translationY.value < -VERTICAL_BLOCK_THRESHOLD) {
//       translationX.value = 0; // Disable left/right swipe
//     }

//     // 🚨 Restrict vertical movement if horizontal displacement is more than 10 pixels
//     if (Math.abs(translationX.value) > HORIZONTAL_BLOCK_THRESHOLD) {
//       translationY.value = 0; // Disable up/down swipe
//     }

//     // Detect horizontal swipe crossing threshold
//     if (Math.abs(translationX.value) > SWIPE_THRESHOLD_X) {
//       runOnJS(onHorizontalThresholdReached)();
//     }

//     // Detect bottom-to-top swipe when within horizontal threshold
//     if (
//       Math.abs(translationX.value) <= HORIZONTAL_BLOCK_THRESHOLD &&
//       translationY.value < -SWIPE_THRESHOLD_Y
//     ) {
//       runOnJS(onVerticalSwipe)(true);
//     }

//     return {
//       transform: [
//         { translateX: translationX.value }, // Allow horizontal movement unless lifted
//         { translateY: translationY.value }, // Allow vertical movement unless swiped sideways
//       ],
//     };
//   });

//   return cardStyle;
// };

// export default useCardSwipeStyle;

// import {
//   SharedValue,
//   useAnimatedStyle,
//   runOnJS,
// } from 'react-native-reanimated';
// import { Dimensions } from 'react-native';

// const SCREEN_WIDTH = Dimensions.get('screen').width;
// const SCREEN_HEIGHT = Dimensions.get('screen').height;
// const SWIPE_THRESHOLD_X = SCREEN_WIDTH * 0.1; // 10% of width
// const SWIPE_THRESHOLD_Y = SCREEN_HEIGHT * 0.1; // 10% of height
// const HORIZONTAL_BLOCK_THRESHOLD = 10; // Block vertical movement if swiped >10px horizontally
// const VERTICAL_BLOCK_THRESHOLD = 20; // Block horizontal movement if swiped >20px vertically

// interface Args {
//   translationX: SharedValue<number>;
//   translationY: SharedValue<number>;
//   onHorizontalThresholdReached: () => void;
//   onVerticalSwipe: (swipedUp: boolean) => void;
// }

// const useCardSwipeStyle = ({
//   translationX,
//   translationY,
//   onHorizontalThresholdReached,
//   onVerticalSwipe,
// }: Args) => {
//   const cardStyle = useAnimatedStyle(() => {
//     // 🚨 Restrict horizontal movement if vertical displacement is more than 20 pixels (lifted up)
//     if (translationY.value < -VERTICAL_BLOCK_THRESHOLD) {
//       translationX.value = 0; // Disable left/right swipe
//     }

//     // 🚨 Restrict vertical movement if horizontal displacement is more than 10 pixels
//     if (Math.abs(translationX.value) > HORIZONTAL_BLOCK_THRESHOLD) {
//       translationY.value = 0; // Disable up/down swipe
//     }

//     // Detect horizontal swipe crossing threshold
//     if (Math.abs(translationX.value) > SWIPE_THRESHOLD_X) {
//       runOnJS(onHorizontalThresholdReached)();
//     }

//     // Detect bottom-to-top swipe when within horizontal threshold
//     if (
//       Math.abs(translationX.value) <= HORIZONTAL_BLOCK_THRESHOLD &&
//       translationY.value < -SWIPE_THRESHOLD_Y
//     ) {
//       runOnJS(onVerticalSwipe)(true);
//     }

//     return {
//       transform: [
//         { translateX: translationX.value }, // Allow horizontal movement unless lifted
//         { translateY: translationY.value }, // Allow vertical movement unless swiped sideways
//       ],
//     };
//   });

//   return cardStyle;
// };

// export default useCardSwipeStyle;

import {
  SharedValue,
  useAnimatedStyle,
  // runOnJS,
} from 'react-native-reanimated';
// import { Dimensions } from 'react-native';

// const SCREEN_WIDTH = Dimensions.get('screen').width;
// const SCREEN_HEIGHT = Dimensions.get('screen').height;

// Define thresholds
// const SWIPE_THRESHOLD_X = SCREEN_WIDTH * 0.3; // 30% of screen width
// const SWIPE_THRESHOLD_Y = SCREEN_HEIGHT * 0.3; // 30% of screen height
// const INITIAL_DETECTION = 10; // Priority detection threshold
// const LIFT_THRESHOLD = 20; // Card lift detection threshold

interface Args {
  translationX: SharedValue<number>;
  translationY: SharedValue<number>;
}

export const useCardSwipeStyle = ({ translationX, translationY }: Args) => {
  const cardStyle = useAnimatedStyle(() => {
    // Track movement priorities
    // const isHorizontal = Math.abs(translationX.value) > INITIAL_DETECTION;
    // const isVertical = Math.abs(translationY.value) > INITIAL_DETECTION;

    // Reset translations if conflict detected
    // if (isHorizontal && isVertical) {
    //   if (Math.abs(translationX.value) > Math.abs(translationY.value)) {
    //     translationY.value = 0; // Prioritize horizontal
    //   } else {
    //     translationX.value = 0; // Prioritize vertical
    //   }
    // }

    // Detect horizontal swipe
    // if (Math.abs(translationX.value) > SWIPE_THRESHOLD_X && !isVertical) {
    //   runOnJS(onHorizontalSwipe)();
    // }

    // // Detect vertical swipe
    // if (translationY.value < -SWIPE_THRESHOLD_Y && !isHorizontal) {
    //   runOnJS(onVerticalSwipe)();
    // }

    return {
      transform: [
        { translateX: translationX.value },
        { translateY: translationY.value },
      ],
    };
  });

  return cardStyle;
};

export default useCardSwipeStyle;
