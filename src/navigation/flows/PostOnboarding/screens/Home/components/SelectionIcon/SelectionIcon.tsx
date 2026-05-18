// import { CrossIcon } from '@components/oasis/Icon';
// import { colors } from '@foundation';
// import AnimatedLottieView from 'lottie-react-native';
// import { StyleSheet, View } from 'react-native';
// import Animated, {
//   interpolate,
//   useAnimatedStyle,
// } from 'react-native-reanimated';
// import { TabBarIconProps } from '../types';
// import FastImage from '@d11/react-native-fast-image';
// import { useEffect, useRef } from 'react';

// const SelectionIcon = ({ menuAnimationValue, isActive }: TabBarIconProps) => {
//   const lottieRef = useRef<AnimatedLottieView>(null);
//   useEffect(() => {
//     if (isActive) {
//       lottieRef.current?.play(55, 56);
//     } else {
//       lottieRef.current?.play();
//     }
//   }, [isActive]);
//   const dogeAnimatedStyle = useAnimatedStyle(() => {
//     if (!menuAnimationValue) return { opacity: 1, transform: [{ scale: 1 }] };
//     return {
//       opacity: interpolate(menuAnimationValue.value, [0, 1], [1, 0]),
//       transform: [
//         {
//           scale: interpolate(menuAnimationValue.value, [0, 1], [1, 0.5]),
//         },
//       ],
//     };
//   });

//   const crossAnimatedStyle = useAnimatedStyle(() => {
//     if (!menuAnimationValue)
//       return { opacity: 0, transform: [{ scale: 0.5 }, { rotate: '-90deg' }] };
//     return {
//       opacity: menuAnimationValue.value,
//       transform: [
//         {
//           scale: interpolate(menuAnimationValue.value, [0, 1], [0.5, 1]),
//         },
//         {
//           rotate: `${interpolate(
//             menuAnimationValue.value,
//             [0, 1],
//             [-90, 0]
//           )}deg`,
//         },
//       ],
//     };
//   });

//   return (
//     <View style={styles.floatingButtonContent}>
//       <Animated.View
//         style={[
//           StyleSheet.absoluteFill,
//           dogeAnimatedStyle,
//           { alignItems: 'center', justifyContent: 'center' },
//         ]}
//       >
//         <AnimatedLottieView
//           ref={lottieRef}
//           autoPlay
//           cacheComposition
//           loop
//           source={require('@lottie/common/tab-flying-doge.json')}
//           style={{ height: 50, aspectRatio: 1 }}
//         />
//       </Animated.View>
//       <Animated.View
//         style={[
//           StyleSheet.absoluteFill,
//           crossAnimatedStyle,
//           { alignItems: 'center', justifyContent: 'center' },
//         ]}
//       >
//         <FastImage
//           source={require('@images/common/flower_button_bg.webp')}
//           style={styles.bgImage}
//         />
//         <CrossIcon color={colors.background.tidalGreen} size={24} />
//       </Animated.View>
//     </View>
//   );
// };

// export default SelectionIcon;

// const styles = StyleSheet.create({
//   bgImage: StyleSheet.absoluteFillObject,
//   floatingButtonContent: {
//     height: 52,
//     width: 52,
//   },
// });
