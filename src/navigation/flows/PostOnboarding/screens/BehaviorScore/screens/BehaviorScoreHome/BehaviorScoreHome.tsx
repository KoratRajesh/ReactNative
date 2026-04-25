// import * as Haptics from 'expo-haptics';
// import { Props } from './types';
// import {
//   Animated,
//   LayoutChangeEvent,
//   NativeScrollEvent,
//   NativeSyntheticEvent,
//   Platform,
//   Pressable,
//   View,
// } from 'react-native';
// import {
//   ArrowIcon,
//   BackWithShaftIcon,
//   BottomSheet,
//   BottomSheetRef,
//   FaqIcon,
//   HighlightedText,
//   LockIcon,
//   ScreenFrame,
//   StyledText,
//   TopNavIconButton,
// } from '@components';
// import styles from './styles';
// import { useSafeAreaInsets } from 'react-native-safe-area-context';
// import { colors, dimensions } from '@foundation';
// import { ScrollView } from 'react-native-gesture-handler';
// import { useEffect, useRef, useState } from 'react';
// import { GradientBorderCircle } from '../../../UserProfile/screens/UserProfileOverview/components';
// import {
//   DosDontsBottomSheet,
//   ExplainedBehaviourScoreSheet,
//   ScoreProgressView,
//   ScoringCriteriaDetails,
// } from '../../components';
// import FastImage from '@d11/react-native-fast-image';
// import { useBehaviourScore, useUserDetailsQuery } from '@hooks';
// import LottieView from 'lottie-react-native';
// import { BehaviorScoreData } from '@api/v2/users/behaviourScore/types';
// import { AnalyticsManager, EventEnum } from '@managers';
// import { getBehaviorScoreData } from '@navigation/helpers/BehaviorScore';

// const ForWomenText = 'Higher score = Higher chance\nto get quality matches';
// const ForMenText = 'Higher score = Higher chance\nto get more matches';
// const AnimatedLottie = Animated.createAnimatedComponent(LottieView);

// const animationDuration = 500;
// const BehaviorScoreHome = ({ navigation }: Props) => {
//   const explainedBSSheetRef = useRef<BottomSheetRef>(null);
//   const dosDontsBottomSheetRef = useRef<BottomSheetRef>(null);

//   const { data: userData } = useUserDetailsQuery({
//     select: (data) => ({
//       gender: data.gender,
//     }),
//   });

//   const { data: behaviourScoreData } = useBehaviourScore();
//   const { top } = useSafeAreaInsets();
//   const wrapperStyle = {
//     paddingTop: Math.max(top, dimensions[12]),
//   };
//   const scrollWrapperStyle = {
//     flex: 1,
//     marginTop: Math.max(top, dimensions[12]),
//   };

//   const navigateToPrevScreen = () => {
//     if (navigation.canGoBack()) navigation.goBack();
//   };

//   const [showDos, setShowDos] = useState(true);

//   const onTapGreenFlag = () => {
//     AnalyticsManager.logEvent({
//       eventType: EventEnum.BehaviourScore,
//       eventName: 'hand',
//       properties: {
//         section: 'DO',
//       },
//     });
//     setShowDos(true);
//     dosDontsBottomSheetRef.current?.present();
//   };
//   const onTapRedFlag = () => {
//     AnalyticsManager.logEvent({
//       eventType: EventEnum.BehaviourScore,
//       eventName: 'hand',
//       properties: {
//         section: 'Don’t',
//       },
//     });
//     setShowDos(false);
//     dosDontsBottomSheetRef.current?.present();
//   };

//   const openExplainedBs = () => {
//     explainedBSSheetRef.current?.present();
//   };

//   const [lottieViewY, setLottieViewY] = useState(0);
//   const [lottieViewHeight, setLottieViewHeight] = useState(0);
//   const progress = useRef(new Animated.Value(0)).current;

//   const [count, setCount] = useState(0);
//   const score = behaviourScoreData?.userBehaviourScore ?? 0;
//   const onLottieViewLayout = (event: LayoutChangeEvent) => {
//     const extraPadding = 112;
//     setLottieViewY(event.nativeEvent.layout.y + extraPadding);
//     setLottieViewHeight(event.nativeEvent.layout.height - extraPadding);
//   };

//   const handleScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
//     const { contentOffset, layoutMeasurement } = event.nativeEvent;
//     const scrollY = contentOffset.y;
//     const screenHeight = layoutMeasurement.height;

//     const lottieTop = lottieViewY;
//     const lottieHeight = lottieViewHeight;
//     const lottieBottom = lottieTop + lottieHeight;

//     const visibleTop = Math.max(scrollY, lottieTop);
//     const visibleBottom = Math.min(scrollY + screenHeight, lottieBottom);
//     const visibleHeight = Math.max(0, visibleBottom - visibleTop);

//     const requiredVisibleHeight = lottieHeight;
//     const ratio = Math.min(
//       1,
//       Math.max(0, visibleHeight / requiredVisibleHeight)
//     );
//     Animated.timing(progress, {
//       toValue: ratio,
//       duration: 0,
//       useNativeDriver: false,
//     }).start();
//   };

//   const onPressScoreCircle = () => {
//     AnalyticsManager.logEvent({
//       eventType: EventEnum.BehaviourScore,
//       eventName: 'score circle',
//     });
//     navigateToScoreDetail();
//   };

//   const onPressTips = () => {
//     AnalyticsManager.logEvent({
//       eventType: EventEnum.BehaviourScore,
//       eventName: 'Tips',
//     });
//     navigateToScoreDetail();
//   };

//   const navigateToEditProfile = () => {
//     navigation.navigate('UserProfile', {
//       screen: 'UserProfileEdit',
//       params: { incognitoStatus: false, openCompletetionModal: true },
//     });
//   };

//   const navigateToScoreDetail = () => {
//     navigation.navigate('ScoreDetailScreen');
//   };

//   useEffect(() => {
//     const timeoutReveal = setTimeout(() => {
//       let start = null;
//       const step = (timestamp) => {
//         if (!start) start = timestamp;
//         const progress = timestamp - (start ?? 0);
//         const value = Math.min(
//           score,
//           Math.floor((progress / animationDuration) * score)
//         );
//         if (Platform.OS === 'ios') {
//           Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
//         } else {
//           Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
//         }
//         setCount(value);
//         if (progress < animationDuration) requestAnimationFrame(step);
//       };
//       requestAnimationFrame(step);
//     }, 300);
//     return () => {
//       clearTimeout(timeoutReveal);
//     };
//   }, [score]);

//   return (
//     <ScreenFrame>
//       <View style={styles.wrapper}>
//         <View style={[styles.header, wrapperStyle]}>
//           <TopNavIconButton
//             icon={
//               <BackWithShaftIcon
//                 color={colors.background.white}
//                 size={dimensions[5]}
//               />
//             }
//             onPress={navigateToPrevScreen}
//           />
//           <StyledText style={styles.title} variant="h3">
//             Profile rating
//           </StyledText>
//           <TopNavIconButton
//             icon={<FaqIcon size={dimensions[5]} />}
//             onPress={openExplainedBs}
//           />
//         </View>
//         <ScrollView
//           bounces={false}
//           contentContainerStyle={[styles.scrollContentStyle]}
//           scrollEventThrottle={16}
//           showsVerticalScrollIndicator={false}
//           style={scrollWrapperStyle}
//           onScroll={handleScroll}
//         >
//           <View style={styles.progrssInfo}>
//             <ScoreProgressView
//               progress={count}
//               score={score}
//               onPress={onPressScoreCircle}
//             />
//             <TipsToBecomeGreenFlagView
//               behaviourScoreData={behaviourScoreData}
//               onPress={onPressTips}
//             />
//           </View>
//           <Pressable style={styles.privateTag} onPress={openExplainedBs}>
//             <LockIcon
//               color={colors.primary.blueShadesBlue_4}
//               size={12}
//               strokeWidth={2}
//             />
//             <StyledText style={styles.privateText} variant="b2-m">
//               This is private & not visible to matches
//             </StyledText>
//           </Pressable>
//           <ScoringCriteriaDetails
//             onPressAiNudge={navigateToEditProfile}
//             onTapScore={navigateToScoreDetail}
//           />
//           <HeartDivider />
//           <View style={styles.whatWantToBe} onLayout={onLottieViewLayout}>
//             <StyledText variant="h4">Who do you want to be?</StyledText>
//             <StyledText variant="b2-m">🧠 Choose wisely</StyledText>
//             <View style={styles.flagLottieWrapper}>
//               <Pressable onPress={onTapRedFlag}>
//                 <AnimatedLottie
//                   loop={false}
//                   progress={progress}
//                   source={require('@lottie/behaviour-score/red-flag.json')}
//                   style={styles.greenRedFlagLottie}
//                 />
//               </Pressable>
//               <Pressable onPress={onTapGreenFlag}>
//                 <AnimatedLottie
//                   loop={false}
//                   progress={progress}
//                   source={require('@lottie/behaviour-score/green-flag.json')}
//                   style={styles.greenRedFlagLottie}
//                 />
//               </Pressable>
//             </View>
//           </View>
//         </ScrollView>
//         <View style={styles.scoreLogicView}>
//           <StyledText style={styles.scoreLogicText} variant="b1-mi">
//             {userData?.gender === 'Male' ? ForMenText : ForWomenText}
//           </StyledText>
//         </View>
//       </View>
//       <BottomSheet ref={explainedBSSheetRef}>
//         <ExplainedBehaviourScoreSheet />
//       </BottomSheet>
//       <BottomSheet ref={dosDontsBottomSheetRef}>
//         <DosDontsBottomSheet showDos={showDos} />
//       </BottomSheet>
//     </ScreenFrame>
//   );
// };

// const TipsToBecomeGreenFlagView = ({
//   onPress,
//   behaviourScoreData,
// }: {
//   onPress: () => void;
//   behaviourScoreData?: BehaviorScoreData;
// }) => {
//   const { highlightedWords, isGood, score, title } =
//     getBehaviorScoreData(behaviourScoreData);

//   return (
//     <Pressable style={styles.tipsToBecome} onPress={onPress}>
//       <GradientBorderCircle
//         isGreen={isGood}
//         score={score}
//         textColor={
//           isGood
//             ? colors.semantics.aquaGreenGreen_1
//             : colors.semantics.cinnamonRedRed_1
//         }
//       />
//       <View style={styles.infoViewInside}>
//         <View style={styles.infoTitleView}>
//           <AnimatedLottie
//             autoPlay
//             source={require('@lottie/behaviour-score/tips-to-becomre-green-flag.json')}
//             style={styles.textlottie}
//           />
//           <ArrowIcon color={colors.background.tidalGreen} size={16} />
//         </View>
//         <HighlightedText
//           color={colors.primary.blueShadesBlue_4}
//           colorVariant="b2-m"
//           coloredWords={highlightedWords}
//           normalColor={colors.background.white}
//           style={styles.infoText}
//           text={title}
//           variant="b2-m"
//         />
//       </View>
//     </Pressable>
//   );
// };

// const HeartDivider = () => {
//   return (
//     <FastImage
//       source={require('@images/match-recommendation-screen/heart-divider-blue.webp')}
//       style={styles.heartDivider}
//     />
//   );
// };

// export default BehaviorScoreHome;
