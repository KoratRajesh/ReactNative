// import * as Haptics from 'expo-haptics';
// import { Animated, Pressable, View } from 'react-native';
// import FastImage from '@d11/react-native-fast-image';
// import { LockIcon, PrimaryButton, ScoreMeter, StyledText } from '@components';
// import styles from './styles';
// import { useEffect, useRef } from 'react';
// import { NavigationProp, Props } from './types';
// import AnimatedLottieView from 'lottie-react-native';
// import { useUserDetailsQuery } from '@hooks';
// import GradientProgressRing from '../GradientProgressRing';
// import { useNavigation } from '@react-navigation/native';
// import { AnalyticsManager, EventEnum } from '@managers';

// const duration = 3000;
// const ProfileRatingIntroCard = ({ isFirstCard }: Props) => {
//   const progressAnim = useRef(new Animated.Value(100)).current;
//   const lottieRef = useRef<AnimatedLottieView>(null);
//   const navigation = useNavigation<NavigationProp>();

//   useEffect(() => {
//     if (isFirstCard) {
//       Animated.timing(progressAnim, {
//         toValue: 0,
//         duration: duration,
//         useNativeDriver: false,
//       }).start();
//       lottieRef.current?.play();
//     } else {
//       lottieRef.current?.pause();
//     }
//     return () => progressAnim.stopAnimation();
//   }, [isFirstCard, progressAnim]);

//   const onPressCheckYourRating = () => {
//     AnalyticsManager.logEvent({
//       eventType: EventEnum.IntroProfileRating,
//       eventName: 'Check your rating',
//     });
//     Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
//     navigation.navigate('UserProfile', {
//       screen: 'UserProfileOverview',
//       params: { initialCard: 'SUBSCRIPTION' },
//     });
//   };

//   return (
//     <View style={styles.mainWrapper}>
//       <View style={styles.wrapper}>
//         <FastImage
//           source={require('@images/behaviour-score/rating-intro-card-bg.webp')}
//           style={styles.bgImage}
//         />
//         <View style={styles.progressContainer}>
//           <Animated.View
//             style={[
//               styles.progressBar,
//               {
//                 width: progressAnim.interpolate({
//                   inputRange: [0, 100],
//                   outputRange: ['0%', '100%'],
//                 }),
//               },
//             ]}
//           />
//         </View>
//         <View style={styles.insideWrapper}>
//           <View style={styles.profileWrap}>
//             <AnimatedLottieView
//               ref={lottieRef}
//               loop={isFirstCard}
//               source={require('@assets/lottie/behaviour-score/rays-bounce.json')}
//               speed={0.4}
//               style={styles.lottie}
//             />
//             <LockedAvtarView onPress={onPressCheckYourRating} />
//             <StyledText style={styles.infoText} variant={'h3'}>
//               Introducing profile rating! See how your profile is performing.
//             </StyledText>
//           </View>
//           <View style={styles.infoWrap}>
//             <PrimaryButton
//               icon={<ScoreMeter size={18} />}
//               label="Check your rating"
//               size="lg"
//               onPress={onPressCheckYourRating}
//             />
//           </View>
//         </View>
//       </View>
//     </View>
//   );
// };

// const LockedAvtarView = ({ onPress }: { onPress: () => void }) => {
//   const { data } = useUserDetailsQuery();
//   const imageUrl = data?.userMedia?.[0]?.photoUrl ?? '';

//   return (
//     <Pressable style={styles.lockedView} onPress={onPress}>
//       <View>
//         <View style={styles.progressRingContainer}>
//           <GradientProgressRing completePercent={100} showAnimation={false} />
//           <View style={styles.imageWrap}>
//             <FastImage source={{ uri: imageUrl }} style={styles.lockOverlay} />
//             <View style={styles.lockOverlay} />
//             <LockIcon size={32} />
//           </View>
//         </View>
//         <View style={styles.newTag}>
//           <StyledText style={styles.newTagText}>New</StyledText>
//         </View>
//       </View>
//     </Pressable>
//   );
// };

// export default ProfileRatingIntroCard;
