// import { LinearGradient } from 'expo-linear-gradient';
// import { useCallback, useEffect, useRef } from 'react';
// import { Props } from './types';
// import { Pressable } from 'react-native-gesture-handler';
// import { Animated, Easing, View } from 'react-native';
// import GradientProgressRing from '../GradientProgressRing';
// import { OutlinedText, Show, StyledText } from '@components';
// import { colors } from '@foundation';
// import styles from './styles';

// const ScoreProgressView = ({
//   progress,
//   onPress,
//   borderColor = colors.primary.blueShadesBlue_1,
//   score,
//   showFlage = true,
// }: Props) => {
//   const scaleAnim = useRef(new Animated.Value(0.7)).current;
//   const opacityAnim = useRef(new Animated.Value(0)).current;
//   const getFlagMessage = useCallback((progress: number) => {
//     if (progress < 50) {
//       return '🚩 Red flag alert: needs fixing';
//     } else if (progress >= 50 && progress <= 69) {
//       return '🚩 Giving red flag vibes';
//     } else if (progress >= 70 && progress <= 84) {
//       return '💚 You’re almost a green flag';
//     } else if (progress >= 85 && progress <= 100) {
//       return '💚 You’re a green forest';
//     } else {
//       return '❓ Invalid progress value';
//     }
//   }, []);

//   useEffect(() => {
//     if (showFlage) {
//       Animated.parallel([
//         Animated.timing(scaleAnim, {
//           toValue: 1,
//           duration: 500,
//           easing: Easing.out(Easing.circle),
//           useNativeDriver: true,
//         }),
//         Animated.timing(opacityAnim, {
//           toValue: 1,
//           duration: 500,
//           easing: Easing.out(Easing.circle),
//           useNativeDriver: true,
//         }),
//       ]).start();
//     }
//   }, [opacityAnim, scaleAnim, showFlage]);

//   return (
//     <Pressable style={styles.progressWrapper} onPress={onPress}>
//       <View style={styles.progressRingContainer}>
//         <LinearGradient
//           colors={['#0D3B5C', '#0E5E91']}
//           style={styles.progressBg}
//         />
//         <GradientProgressRing
//           color={colors.greenShades.gShadesGreen_1}
//           completePercent={score ?? progress}
//         />
//         <View style={styles.progressText}>
//           <OutlinedText
//             outlineThickness={2.4}
//             shadowVariant="lg"
//             variant="h-ultra-max"
//           >
//             {progress}
//           </OutlinedText>
//         </View>
//       </View>
//       <Show when={showFlage}>
//         <Animated.View
//           style={[
//             styles.flagvibeChip,
//             {
//               borderColor,
//               backgroundColor: getFlagMessage(score ?? progress).includes('🚩')
//                 ? colors.semantics.cinnamonRedRed_2
//                 : colors.semantics.aquaGreenGreen_2,
//               transform: [{ scale: scaleAnim }],
//               opacity: opacityAnim,
//             },
//           ]}
//         >
//           <StyledText
//             variant="b2-m"
//             style={[
//               styles.flagvibeText,
//               {
//                 color: getFlagMessage(score ?? progress).includes('🚩')
//                   ? colors.semantics.cinnamonRed
//                   : colors.semantics.typoGreen,
//               },
//             ]}
//           >
//             {getFlagMessage(score ?? progress)}
//           </StyledText>
//         </Animated.View>
//       </Show>
//     </Pressable>
//   );
// };
// export default ScoreProgressView;
