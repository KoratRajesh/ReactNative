// import { View, Animated, Pressable, Platform } from 'react-native';
// import styles from './styles';
// import { useEffect, useRef, useState } from 'react';
// import { LockedViewProps, Props } from './types';
// import * as Haptics from 'expo-haptics';
// import { useSafeAreaInsets } from 'react-native-safe-area-context';
// import { colors, dimensions } from '@foundation';
// import {
//   GradientProgressRing,
//   ScoreProgressView,
// } from '@navigation/flows/PostOnboarding/screens/BehaviorScore/components';
// import {
//   LockIcon,
//   PrimaryButton,
//   ScoreMeter,
//   Show,
//   StyledText,
// } from '@components';
// import {
//   useBehaviourScore,
//   useInitDataMutation,
//   useUserDetailsQuery,
// } from '@hooks';
// import FastImage from '@d11/react-native-fast-image';
// import { AnalyticsManager, EventEnum } from '@managers';

// const duration = 600;
// const AnimatedPressable = Animated.createAnimatedComponent(Pressable);
// const BehaviorScoreIntroModal = ({ onPress, onClose }: Props) => {
//   const { mutate: initMutate } = useInitDataMutation();
//   const { data: behaviourScoreData } = useBehaviourScore();
//   const { data: userData } = useUserDetailsQuery({
//     select: (data) => ({ gender: data.gender }),
//   });

//   const [isTapToReveal, setIsTapToReveal] = useState(false);
//   const [showScoreFlage, setShowScoreFlage] = useState(false);
//   const [showScoreLogic, setShowScoreLogic] = useState(false);
//   const [showSeeProfileBtn, setShowSeeProfileBtn] = useState(false);
//   const fadeAnim = useRef(new Animated.Value(0)).current;

//   const { top } = useSafeAreaInsets();
//   const wrapperStyle = { paddingTop: Math.max(top, dimensions[15]) };

//   const [count, setCount] = useState(0);
//   const score = behaviourScoreData?.userBehaviourScore ?? 0;
//   const logicTextOpacity = useRef(new Animated.Value(0)).current;
//   const logicTextTranslate = useRef(new Animated.Value(-10)).current;
//   const btnOpacity = useRef(new Animated.Value(0)).current;
//   const btnTranslate = useRef(new Animated.Value(-10)).current;
//   const containerHeight = useRef(new Animated.Value(0)).current;

//   useEffect(() => {
//     Animated.timing(fadeAnim, {
//       toValue: 0.7,
//       duration: 300,
//       useNativeDriver: true,
//     }).start();
//   }, [fadeAnim]);

//   useEffect(() => {
//     AnalyticsManager.logEvent({
//       eventType: EventEnum.IntroProfileRating,
//       eventName: 'landing page appeared',
//     });
//   }, []);

//   useEffect(() => {
//     const timeout = setTimeout(() => {
//       const todayDate = new Date().toISOString().split('T')[0];
//       initMutate({
//         behaviorScore: {
//           introShown: true,
//           cardShownDate: todayDate,
//           cardShownCount: 2,
//         },
//       });
//     }, 1000);
//     return () => clearTimeout(timeout);
//   }, [initMutate]);

//   const sendEventIntroFinish = () => {
//     AnalyticsManager.logEvent({
//       eventType: EventEnum.IntroProfileRating,
//       eventName: 'intro finished',
//     });
//   };

//   useEffect(() => {
//     if (!isTapToReveal) return;

//     const timeoutReveal = setTimeout(() => {
//       let start = null;
//       const step = (timestamp) => {
//         if (!start) start = timestamp;
//         const progress = timestamp - (start ?? 0);
//         const value = Math.min(
//           score,
//           Math.floor((progress / duration) * score)
//         );
//         setCount(value);
//         if (Platform.OS === 'ios') {
//           Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
//         } else {
//           Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
//         }
//         if (progress < duration) requestAnimationFrame(step);
//       };
//       requestAnimationFrame(step);
//     }, 300);

//     const timeoutShow = setTimeout(() => setShowScoreFlage(true), 800);

//     const timeoutAnim = setTimeout(() => {
//       Animated.timing(containerHeight, {
//         toValue: 140,
//         duration: 400,
//         useNativeDriver: false,
//       }).start();

//       setTimeout(() => {
//         setShowScoreLogic(true);
//         setShowSeeProfileBtn(true);
//         sendEventIntroFinish();

//         Animated.parallel([
//           Animated.timing(logicTextOpacity, {
//             toValue: 1,
//             duration: 300,
//             useNativeDriver: true,
//           }),
//           Animated.timing(logicTextTranslate, {
//             toValue: 0,
//             duration: 300,
//             useNativeDriver: true,
//           }),
//           Animated.timing(btnOpacity, {
//             toValue: 1,
//             duration: 300,
//             useNativeDriver: true,
//           }),
//           Animated.timing(btnTranslate, {
//             toValue: 0,
//             duration: 300,
//             useNativeDriver: true,
//           }),
//         ]).start();
//       }, 100);
//     }, 1300);

//     return () => {
//       clearTimeout(timeoutReveal);
//       clearTimeout(timeoutShow);
//       clearTimeout(timeoutAnim);
//     };
//   }, [
//     btnOpacity,
//     btnTranslate,
//     containerHeight,
//     isTapToReveal,
//     logicTextOpacity,
//     logicTextTranslate,
//     score,
//   ]);

//   const onPressOverlay = () => {
//     if (showSeeProfileBtn) onClose();
//   };

//   const onPressTile = () => {
//     if (showSeeProfileBtn) onPress();
//   };

//   const onPressTapToReveal = () => {
//     AnalyticsManager.logEvent({
//       eventType: EventEnum.IntroProfileRating,
//       eventName: 'landing page: clicked',
//     });
//     Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
//     setIsTapToReveal(true);
//   };

//   return (
//     <View style={[styles.wrapper, wrapperStyle]}>
//       <AnimatedPressable
//         style={[styles.bgWrapper, { opacity: fadeAnim }]}
//         onPress={onPressOverlay}
//       />
//       <View style={styles.insideWrap}>
//         {/* <BehaviorScoreCard
//           notShowLottie
//           showColorBorder
//           showAnimation={showScoreLogic}
//           showIntoText={!showScoreLogic}
//           onPress={onPressTile}
//         /> */}

//         <View>
//           {/* <View style={styles.tooltipIcon}>
//             <TriangleTip />
//           </View> */}
//           <View style={styles.progressInfoView}>
//             <Show
//               when={!isTapToReveal}
//               fallback={
//                 <View>
//                   <Pressable onPress={onPressTile}>
//                     <ScoreProgressView
//                       borderColor={colors.common.white}
//                       progress={count}
//                       score={score}
//                       showFlage={showScoreFlage}
//                       onPress={onPressTile}
//                     />
//                   </Pressable>
//                   <Animated.View
//                     style={{
//                       height: containerHeight,
//                       overflow: 'hidden',
//                       gap: dimensions[6],
//                       paddingTop: dimensions[6],
//                     }}
//                   >
//                     {showScoreLogic ? (
//                       <Animated.View
//                         style={{
//                           opacity: logicTextOpacity,
//                           transform: [{ translateY: logicTextTranslate }],
//                         }}
//                       >
//                         <StyledText
//                           style={styles.scoreLogicText}
//                           variant="b1-mi"
//                         >
//                           {userData?.gender === 'Male'
//                             ? 'Higher score = Higher chances of getting matched'
//                             : 'Higher score = Higher chance to get quality matches'}
//                         </StyledText>
//                       </Animated.View>
//                     ) : null}
//                     {showSeeProfileBtn ? (
//                       <Animated.View
//                         style={{
//                           opacity: btnOpacity,
//                           transform: [{ translateY: btnTranslate }],
//                         }}
//                       >
//                         <Pressable
//                           style={styles.seeProfileRating}
//                           onPress={onPressTile}
//                         >
//                           <StyledText
//                             style={styles.seeProfileRatingText}
//                             variant="h4"
//                           >
//                             See profile rating
//                           </StyledText>
//                         </Pressable>
//                       </Animated.View>
//                     ) : null}
//                   </Animated.View>
//                   <Show when={showSeeProfileBtn}>
//                     <View style={styles.privateTag}>
//                       <LockIcon
//                         color={colors.primary.blueShadesBlue_4}
//                         size={12}
//                         strokeWidth={2}
//                       />
//                       <StyledText style={styles.privateText} variant="c1-m">
//                         This is private & not visible to your matches
//                       </StyledText>
//                     </View>
//                   </Show>
//                 </View>
//               }
//             >
//               <LockedAvtarView onPressTapToRevel={onPressTapToReveal} />
//             </Show>
//           </View>
//         </View>
//       </View>
//     </View>
//   );
// };

// const LockedAvtarView = ({ onPressTapToRevel }: LockedViewProps) => {
//   const { data } = useUserDetailsQuery();
//   const imageUrl = data?.userMedia?.[0]?.photoUrl ?? '';

//   return (
//     <View style={styles.lockedWrapper}>
//       <View style={styles.lockedView}>
//         <Pressable
//           style={styles.progressRingContainer}
//           onPress={onPressTapToRevel}
//         >
//           <GradientProgressRing completePercent={100} showAnimation={false} />
//           <View style={styles.imageWrap}>
//             <FastImage source={{ uri: imageUrl }} style={styles.lockOverlay} />
//             <View style={styles.lockOverlay} />
//             <LockIcon size={32} />
//           </View>
//         </Pressable>
//       </View>
//       <StyledText style={styles.unlockProfileText} variant="h3">
//         Unlock your profile rating now!
//       </StyledText>
//       <PrimaryButton
//         icon={<ScoreMeter size={18} />}
//         label="Tap to reveal"
//         size="lg"
//         onPress={onPressTapToRevel}
//       />
//     </View>
//   );
// };

// // const TriangleTip = () => (
// //   <Svg height={14} viewBox="0 0 24 14" width={24}>
// //     <Polygon fill={colors.background.white} points="0,14 12,0 24,14" />
// //   </Svg>
// // );

// export default BehaviorScoreIntroModal;
