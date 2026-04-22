// import { useCallback, useEffect, useState } from 'react';
// import {
//   interpolate,
//   runOnJS,
//   useAnimatedStyle,
//   useSharedValue,
//   withDelay,
//   withTiming,
// } from 'react-native-reanimated';

// export const useSelectionAnimation = () => {
//   const [isMenuOpen, setIsMenuOpen] = useState(false);
//   const [isMenuRendered, setIsMenuRendered] = useState(false);
//   const menuAnimationValue = useSharedValue(0);
//   const tiltAnimationValue = useSharedValue(0);

//   useEffect(() => {
//     if (isMenuOpen) {
//       setIsMenuRendered(true);
//       menuAnimationValue.value = withTiming(1, { duration: 300 });
//       tiltAnimationValue.value = withDelay(
//         300,
//         withTiming(1, { duration: 200 })
//       );
//     } else {
//       tiltAnimationValue.value = withTiming(0, { duration: 50 });
//       menuAnimationValue.value = withDelay(
//         50,
//         withTiming(0, { duration: 100 }, (finished) => {
//           if (finished) {
//             runOnJS(setIsMenuRendered)(false);
//           }
//         })
//       );
//     }
//   }, [isMenuOpen, menuAnimationValue, tiltAnimationValue]);

//   const animatedOverlayStyle = useAnimatedStyle(() => ({
//     opacity: menuAnimationValue.value,
//   }));

//   const animatedCardsContainerStyle = useAnimatedStyle(() => ({
//     opacity: menuAnimationValue.value,
//     transform: [
//       {
//         translateY: interpolate(menuAnimationValue.value, [0, 1], [200, 0]),
//       },
//     ],
//   }));

//   const leftCardAnimatedStyle = useAnimatedStyle(() => ({
//     transform: [
//       {
//         rotate: `${interpolate(tiltAnimationValue.value, [0, 1], [0, -3])}deg`,
//       },
//     ],
//   }));

//   const rightCardAnimatedStyle = useAnimatedStyle(() => ({
//     transform: [
//       {
//         rotate: `${interpolate(tiltAnimationValue.value, [0, 1], [0, 3])}deg`,
//       },
//     ],
//   }));

//   const toggleMenu = useCallback(() => {
//     setIsMenuOpen((prev) => !prev);
//   }, []);

//   return {
//     isMenuOpen,
//     isMenuRendered,
//     toggleMenu,
//     menuAnimationValue,
//     tiltAnimationValue,
//     animatedOverlayStyle,
//     animatedCardsContainerStyle,
//     leftCardAnimatedStyle,
//     rightCardAnimatedStyle,
//   };
// };
