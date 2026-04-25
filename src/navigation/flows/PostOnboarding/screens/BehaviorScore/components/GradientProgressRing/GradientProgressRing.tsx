// import { useEffect } from 'react';
// import { View } from 'react-native';
// import Animated, {
//   interpolate,
//   useAnimatedProps,
//   useSharedValue,
//   withSpring,
// } from 'react-native-reanimated';
// import { Circle, Defs, LinearGradient, Stop, Svg } from 'react-native-svg';
// import styles from './styles';
// import type { Props } from './types';

// const AnimatedCircle = Animated.createAnimatedComponent(Circle);

// const GradientProgressRing = ({
//   completePercent,
//   style,
//   gradientColors = ['#00CDA4', '#CDEF39', '#F1E05D', '#F69C0F', '#FD6A08'],
//   children,
//   increasedBy,
//   showAnimation = true,
// }: Props) => {
//   const radius = 61;
//   const circumference = 2 * Math.PI * radius;
//   const center = 65;
//   const strokeWidth = 8;

//   const progress = useSharedValue(0);

//   const animatedProps = useAnimatedProps(() => ({
//     strokeDashoffset: interpolate(progress.value, [0, 1], [circumference, 0]),
//   }));

//   useEffect(() => {
//     const finalPercent = Math.min(1, completePercent / 100);
//     const delay = showAnimation ? 500 : 0;

//     const timer = setTimeout(() => {
//       progress.value = showAnimation
//         ? withSpring(finalPercent, { damping: 20, mass: 3 })
//         : finalPercent;
//     }, delay);

//     return () => clearTimeout(timer);
//   }, [completePercent, progress, showAnimation]);

//   useEffect(() => {
//     if (!increasedBy) return;

//     const finalPercent = Math.min(1, (completePercent + increasedBy) / 100);
//     const delay = showAnimation ? 1500 : 0;

//     const timer = setTimeout(() => {
//       progress.value = showAnimation
//         ? withSpring(finalPercent, { damping: 20, mass: 3 })
//         : finalPercent;
//     }, delay);

//     return () => clearTimeout(timer);
//   }, [completePercent, increasedBy, progress, showAnimation]);

//   const segments = [
//     { startColor: gradientColors[0], endColor: gradientColors[1] },
//     { startColor: gradientColors[1], endColor: gradientColors[2] },
//     { startColor: gradientColors[2], endColor: gradientColors[3] },
//     { startColor: gradientColors[3], endColor: gradientColors[4] },
//     { startColor: gradientColors[4], endColor: gradientColors[0] },
//   ];

//   return (
//     <View style={[styles.wrapper, style]}>
//       <Svg fill="none" viewBox="0 0 130 130">
//         <Defs>
//           {segments.map((seg, i) => (
//             <LinearGradient
//               key={`gradient-${i}`}
//               gradientTransform={`rotate(${22.6 + i * 72} ${center} ${center})`}
//               id={`segmentGradient${i}`}
//               x1="0%"
//               x2="100%"
//               y1="0%"
//               y2="100%"
//             >
//               <Stop offset="0%" stopColor={seg.startColor} />
//               <Stop offset="100%" stopColor={seg.endColor} />
//             </LinearGradient>
//           ))}
//           <LinearGradient
//             gradientTransform={`rotate(22.6 ${center} ${center})`}
//             id="progressGradient"
//             x1="0%"
//             x2="100%"
//             y1="0%"
//             y2="100%"
//           >
//             {gradientColors.map((color, i) => (
//               <Stop
//                 key={`stop-${i}`}
//                 offset={`${22.7 + i * 14.93}%`}
//                 stopColor={color}
//               />
//             ))}
//           </LinearGradient>
//         </Defs>

//         <Circle
//           cx={center}
//           cy={center}
//           fill="none"
//           r={radius}
//           stroke="rgba(0, 0, 0, 1)"
//           strokeWidth={strokeWidth}
//         />

//         <AnimatedCircle
//           animatedProps={animatedProps}
//           cx={center}
//           cy={center}
//           fill="none"
//           r={radius}
//           stroke="url(#progressGradient)"
//           strokeDasharray={circumference}
//           strokeLinecap="round"
//           strokeWidth={strokeWidth}
//           transform={`rotate(18 ${center} ${center})`}
//         />
//       </Svg>

//       {children ? (
//         <View style={styles.childrenContainer}>{children}</View>
//       ) : null}
//     </View>
//   );
// };

// export default GradientProgressRing;
