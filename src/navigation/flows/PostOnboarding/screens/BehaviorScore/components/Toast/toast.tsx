// import * as Haptics from 'expo-haptics';
// import { LinearGradient } from 'expo-linear-gradient';
// import { View, StyleProp, Dimensions, Pressable } from 'react-native';
// import { useSafeAreaInsets } from 'react-native-safe-area-context';
// import { colors, dimensions } from '@foundation';
// import {
//   ArrowDownIcon,
//   ArrowUpIcon,
//   HighlightedText,
//   OutlinedText,
//   Show,
//   StyledText,
// } from '@components';
// import GradientProgressRing from '../GradientProgressRing';
// import FastImage, { ImageStyle } from '@d11/react-native-fast-image';
// import { styles } from './styles';
// import { useEffect, useCallback, useState } from 'react';
// import Animated, {
//   useSharedValue,
//   useAnimatedStyle,
//   withTiming,
//   runOnJS,
//   withSpring,
// } from 'react-native-reanimated';
// import { Gesture, GestureDetector } from 'react-native-gesture-handler';

// const AnimatedPressable = Animated.createAnimatedComponent(Pressable);
// const animationDuration = 600;
// const gradientBg = [
//   'rgba(0, 0, 0, 0.9)',
//   'rgba(0, 0, 0, 0.8)',
//   'rgba(0, 0, 0, 0.5)',
//   'rgba(0, 0, 0, 0.1)',
//   'rgba(0, 0, 0, 0)',
// ];
// type BehaviorScoreToastProps = {
//   title: string;
//   localImage: number;
//   remoteImage: string;
//   progress: number;
//   imageIconStyle?: StyleProp<ImageStyle>;
//   onDismiss?: () => void;
//   duration?: number;
//   increasedBy?: number;
//   highlightedWords?: string[];
//   onTapToast: () => void;
// };

// const BehaviorScoreToast = ({
//   title,
//   localImage,
//   remoteImage,
//   progress,
//   imageIconStyle,
//   onDismiss,
//   duration = 5000,
//   increasedBy,
//   highlightedWords = [],
//   onTapToast,
// }: BehaviorScoreToastProps) => {
//   const { top } = useSafeAreaInsets();
//   const [showSaperator, setShowSaperator] = useState(false);
//   const translateY = useSharedValue(-200);
//   const opacity = useSharedValue(0);
//   const textWidth = useSharedValue(dimensions[14]);
//   const [showUpDown, setShowUpDown] = useState(false);

//   useEffect(() => {
//     translateY.value = withSpring(0, { damping: 20, stiffness: 100 });
//     opacity.value = withTiming(1, { duration: 300 });

//     const timer = setTimeout(() => {
//       setShowSaperator(true);
//       const windowWidth = Dimensions.get('window').width;
//       const targetWidth = windowWidth - 32;
//       textWidth.value = withSpring(targetWidth, {
//         damping: 20,
//         stiffness: 100,
//       });
//     }, 2000);

//     return () => clearTimeout(timer);
//   }, [opacity, translateY, textWidth]);

//   const [newScore, setNewScore] = useState<number>(progress);
//   useEffect(() => {
//     if (progress == null || increasedBy == null) return;
//     const startValue = progress;
//     const endValue = progress + increasedBy;
//     const startTimestamp = { current: 0 };
//     let lastValue = startValue;
//     const step = (timestamp: number) => {
//       if (!startTimestamp.current) startTimestamp.current = timestamp;

//       const elapsed = timestamp - startTimestamp.current;
//       const progressRatio = Math.min(elapsed / animationDuration, 1);
//       const currentValue = Math.round(
//         startValue + (endValue - startValue) * progressRatio
//       );
//       if (currentValue !== lastValue) {
//         setNewScore(currentValue);
//         Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
//         lastValue = currentValue;
//       }
//       if (elapsed < animationDuration) {
//         requestAnimationFrame(step);
//       }
//     };
//     const timer = setTimeout(() => {
//       requestAnimationFrame(step);
//       setShowUpDown(true);
//     }, 1500);
//     return () => clearTimeout(timer);
//   }, [increasedBy, progress]);

//   const handleDismiss = useCallback(() => {
//     translateY.value = withTiming(-200, { duration: 300 });
//     opacity.value = withTiming(0, { duration: 300 }, () => {
//       if (onDismiss) {
//         runOnJS(onDismiss)();
//       }
//     });
//   }, [onDismiss, translateY, opacity]);

//   useEffect(() => {
//     const timer = setTimeout(() => {
//       handleDismiss();
//     }, duration);

//     return () => clearTimeout(timer);
//   }, [handleDismiss, duration]);

//   const panGesture = Gesture.Pan()
//     .onUpdate((event) => {
//       if (event.translationY < 0) {
//         translateY.value = event.translationY;
//         opacity.value = Math.max(0, 1 + event.translationY / 100);
//       }
//     })
//     .onEnd((event) => {
//       if (event.translationY < -50 || event.velocityY < -500) {
//         runOnJS(handleDismiss)();
//       } else {
//         translateY.value = withSpring(0);
//         opacity.value = withTiming(1);
//       }
//     });

//   const animatedStyle = useAnimatedStyle(() => {
//     return {
//       transform: [{ translateY: translateY.value }],
//       opacity: opacity.value,
//     };
//   });

//   const textAnimatedStyle = useAnimatedStyle(() => {
//     return {
//       width: textWidth.value,
//     };
//   });

//   const renderProgressScore = () => {
//     if (newScore <= 0) {
//       return null;
//     }
//     return (
//       <View style={styles.progressScore}>
//         <OutlinedText variant="h4">{newScore}</OutlinedText>
//         {increasedBy !== undefined && (
//           <Show when={showUpDown}>
//             <View
//               style={{
//                 flexDirection: 'row',
//                 alignItems: 'center',
//                 justifyContent: 'center',
//               }}
//             >
//               {increasedBy > 0 ? (
//                 <ArrowUpIcon />
//               ) : increasedBy < 0 ? (
//                 <ArrowDownIcon />
//               ) : null}
//               <StyledText
//                 variant="c1-m"
//                 style={{
//                   color:
//                     increasedBy < 0
//                       ? colors.semantics.cinnamonRedRed_1
//                       : colors.semantics.aquaGreenGreen_1,
//                 }}
//               >
//                 {Math.abs(increasedBy)}
//               </StyledText>
//             </View>
//           </Show>
//         )}
//       </View>
//     );
//   };

//   const onTap = () => {
//     if (showSaperator) onTapToast();
//   };

//   return (
//     <GestureDetector gesture={panGesture}>
//       <AnimatedPressable style={animatedStyle} onPress={onTap}>
//         <LinearGradient
//           colors={gradientBg}
//           locations={[0, 0.5635, 0.7628, 0.921, 1]}
//           style={{ alignItems: 'center', justifyContent: 'center' }}
//         >
//           <View style={[styles.outerContainer, { marginTop: top + 12 }]}>
//             <Animated.View style={[styles.toastContainer, textAnimatedStyle]}>
//               <View style={styles.progressRingContainer}>
//                 <GradientProgressRing
//                   color={colors.greenShades.gShadesGreen_1}
//                   completePercent={progress}
//                   increasedBy={increasedBy}
//                 >
//                   <LinearGradient
//                     colors={['#03253A', '#093B5D']}
//                     end={{ x: 0, y: 0 }}
//                     start={{ x: 0, y: 1 }}
//                     style={styles.gradientBackground}
//                   >
//                     {remoteImage ? (
//                       <FastImage
//                         resizeMode="contain"
//                         source={{ uri: remoteImage }}
//                         style={[styles.imageStyle, imageIconStyle]}
//                       />
//                     ) : localImage ? (
//                       <FastImage
//                         resizeMode="contain"
//                         source={localImage}
//                         style={[styles.imageStyle, imageIconStyle]}
//                       />
//                     ) : (
//                       renderProgressScore()
//                     )}
//                   </LinearGradient>
//                 </GradientProgressRing>
//               </View>
//               {!!showSaperator && (
//                 <View
//                   style={{
//                     flex: 1,
//                     paddingLeft: dimensions[2.5],
//                     paddingRight: dimensions[4],
//                   }}
//                 >
//                   <HighlightedText
//                     color={colors.primary.blueShadesBlue_4}
//                     colorVariant="b2-m"
//                     coloredWords={highlightedWords}
//                     numberOfLines={2}
//                     style={{ textAlign: 'left' }}
//                     text={title}
//                     variant="b2-m"
//                   />
//                 </View>
//               )}
//             </Animated.View>
//           </View>
//         </LinearGradient>
//       </AnimatedPressable>
//     </GestureDetector>
//   );
// };

// export default BehaviorScoreToast;
