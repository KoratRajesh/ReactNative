// import { Props } from './types';
// import { TouchableOpacity, View } from 'react-native';
// import {
//   BackWithShaftIcon,
//   BottomSheet,
//   BottomSheetRef,
//   Chip,
//   DisableIcon,
//   ForwardIcon,
//   OutlinedText,
//   RightIcon,
//   ScreenFrame,
//   Show,
//   StyledText,
//   TopNavIconButton,
// } from '@components';
// import styles from './styles';
// import { useSafeAreaInsets } from 'react-native-safe-area-context';
// import { colors, dimensions } from '@foundation';
// import { FlatList, ScrollView } from 'react-native-gesture-handler';
// import { BoostScorActionType } from '../../types';
// import {
//   DosDontsBottomSheet,
//   GradientProgressRing,
//   ScoreCheckListTile,
// } from '../../components';
// import FastImage, { Source } from '@d11/react-native-fast-image';
// import { useCallback, useRef, useState } from 'react';
// import InstructionWidget from '../../components/InstructionWidget';
// import { LinearGradient } from 'expo-linear-gradient';
// import { useBehaviourScore } from '@hooks';
// import { RecentImpactsResponse } from '@api/v2/users/behaviourScore/types';

// const ScoreDetailScreen = ({ navigation }: Props) => {
//   const { top } = useSafeAreaInsets();
//   const { data: behaviourScoreData } = useBehaviourScore();
//   const wrapperStyle = {
//     paddingTop: Math.max(top, dimensions[12]),
//   };
//   const dosDontsBottomSheetRef = useRef<BottomSheetRef>(null);
//   const [showDos, setShowDos] = useState(true);

//   const navigateToPrevScreen = () => {
//     if (navigation.canGoBack()) navigation.goBack();
//   };
//   const getFlagMessage = useCallback((progress: number) => {
//     if (progress < 50) {
//       return 'Red flag alert: needs fixing';
//     } else if (progress >= 50 && progress <= 69) {
//       return 'Giving red flag vibes';
//     } else if (progress >= 70 && progress <= 84) {
//       return 'You’re almost a green flag';
//     } else if (progress >= 85 && progress <= 100) {
//       return 'You’re a green forest';
//     } else {
//       return '❓ Invalid progress value';
//     }
//   }, []);

//   const renderItem = ({ item }: { item: RecentImpactsResponse }) => {
//     return (
//       <ScoreCheckListTile
//         highlightedWords={item.highlightedWords}
//         isGreen={item.checklistState === 'GOOD'}
//         score={item.checklistScore ?? ''}
//         title={item.tileText}
//         varient="white"
//       />
//     );
//   };

//   const openDosDontSheet = (isDos: boolean) => {
//     setShowDos(isDos);
//     dosDontsBottomSheetRef.current?.present();
//   };

//   const getItems = useCallback((): {
//     title: string;
//     icon: Source;
//     description: string;
//     action: BoostScorActionType;
//   }[] => {
//     const { profileCompletion, facePhotoUpload, matchAgeRange } =
//       behaviourScoreData?.sectionWiseScores?.profileQuality || {};

//     const { normalMemeSwipe } =
//       behaviourScoreData?.sectionWiseScores?.memeSwipe || {};

//     const { profileVerificationSuccess } =
//       behaviourScoreData?.sectionWiseScores?.trustSafety || {};

//     const config = [
//       {
//         title: 'Swipe a few memes now',
//         icon: require('@assets/images/behaviour-score/swipe.webp'),
//         scoreItem: normalMemeSwipe,
//         action: BoostScorActionType.swipeMemes,
//       },
//       {
//         title: 'Update profile',
//         icon: require('@assets/images/behaviour-score/edit.webp'),
//         scoreItem: profileCompletion,
//         action: BoostScorActionType.updateProfile,
//       },
//       {
//         title: 'Upload your photos',
//         icon: require('@assets/images/behaviour-score/user.webp'),
//         scoreItem: facePhotoUpload,
//         action: BoostScorActionType.uploadPhotos,
//       },
//       {
//         title: 'Verify your profile',
//         icon: require('@assets/images/behaviour-score/verification.webp'),
//         scoreItem: profileVerificationSuccess,
//         action: BoostScorActionType.verifyProfile,
//       },
//       {
//         title: 'Adjust match age range',
//         icon: require('@assets/images/behaviour-score/matches.webp'),
//         scoreItem: matchAgeRange,
//         action: BoostScorActionType.ageRange,
//       },
//     ];

//     return config
//       .filter(({ scoreItem }) => (scoreItem?.improvable ?? 0) > 0)
//       .map(({ title, icon, scoreItem, action }) => ({
//         title,
//         icon,
//         description: `+${scoreItem!.improvable}`,
//         action,
//       }));
//   }, [behaviourScoreData]);

//   const options = ['Do’s', 'Dont’s'];
//   const renderTags = options.map((value, index) => {
//     const iconColor =
//       index === 0 ? colors.semantics.aquaGreen : colors.semantics.cinnamonRed;
//     const icon =
//       index === 0 ? (
//         <RightIcon color={iconColor} size={16} />
//       ) : (
//         <DisableIcon color={iconColor} size={16} />
//       );
//     return (
//       <View key={value}>
//         <Chip
//           colorScheme="green"
//           icon={icon}
//           iconColor={iconColor}
//           iconPosition="left"
//           isSelected={false}
//           label={value}
//           onPress={() => openDosDontSheet(index === 0)}
//         />
//       </View>
//     );
//   });

//   const onPressSeeAll = () => {
//     navigation.navigate('RecentScoreImpact', {
//       list: behaviourScoreData?.recentImpacts ?? [],
//     });
//   };

//   const boosList = getItems();

//   return (
//     <ScreenFrame>
//       <View style={styles.wrapper}>
//         <View style={[styles.header, wrapperStyle]}>
//           <TopNavIconButton
//             hitSlop={{
//               top: dimensions[2],
//               bottom: dimensions[2],
//               left: dimensions[2],
//               right: dimensions[2],
//             }}
//             icon={
//               <BackWithShaftIcon
//                 color={colors.primary.yaleBlue}
//                 size={dimensions[5]}
//               />
//             }
//             onPress={navigateToPrevScreen}
//           />
//           <OutlinedText variant="h2-pro">Rating info</OutlinedText>
//         </View>
//         <ScrollView
//           contentContainerStyle={styles.contentContainerStyle}
//           showsVerticalScrollIndicator={false}
//         >
//           <View style={styles.headerInfoWrap}>
//             <View style={styles.headerInfoInside}>
//               <ProgressView
//                 progress={behaviourScoreData?.userBehaviourScore || 0}
//               />
//               <View>
//                 <StyledText
//                   variant="h3"
//                   style={{
//                     color:
//                       (behaviourScoreData?.userBehaviourScore ?? 0) < 70
//                         ? colors.semantics.cinnamonRed
//                         : colors.semantics.typoGreen,
//                   }}
//                 >
//                   {getFlagMessage(behaviourScoreData?.userBehaviourScore || 0)}
//                 </StyledText>
//                 <StyledText variant="b2-m">
//                   Lower score will affect your matches
//                 </StyledText>
//               </View>
//             </View>
//             <View style={styles.chipSelection}>{renderTags}</View>
//           </View>
//           <Show when={boosList.length > 0}>
//             <View style={{ paddingHorizontal: dimensions[5], flex: 1 }}>
//               <InstructionWidget
//                 heading={'Boost your rating'}
//                 items={getItems()}
//               />
//             </View>
//           </Show>
//           <View style={styles.recentImpactWrap}>
//             <View style={styles.recentImpact}>
//               <FastImage
//                 source={require('@images/behaviour-score/recent-score.webp')}
//                 style={styles.recentIcon}
//               />
//               <StyledText variant="h4">Recent rating impact</StyledText>
//             </View>
//             <FlatList
//               contentContainerStyle={styles.listWrapper}
//               data={behaviourScoreData?.recentImpacts.slice(0, 3)}
//               renderItem={renderItem}
//               showsVerticalScrollIndicator={false}
//             />
//             <Show when={(behaviourScoreData?.recentImpacts?.length ?? 0) > 3}>
//               <TouchableOpacity
//                 style={styles.seeAllButtonWrap}
//                 onPress={onPressSeeAll}
//               >
//                 <StyledText style={styles.seeAllText} variant="b1-m">
//                   See all
//                 </StyledText>
//                 <ForwardIcon
//                   color={colors.primary.yaleBlue}
//                   size={14}
//                   strokeWidth={2}
//                 />
//               </TouchableOpacity>
//             </Show>
//           </View>
//         </ScrollView>
//       </View>
//       <BottomSheet ref={dosDontsBottomSheetRef}>
//         <DosDontsBottomSheet showDos={showDos} />
//       </BottomSheet>
//     </ScreenFrame>
//   );
// };

// const ProgressView = ({ progress }: { progress: number }) => {
//   return (
//     <View style={styles.progressWrapper}>
//       <LinearGradient
//         colors={['#0D3B5C', '#0E5E91']}
//         style={styles.progressBg}
//       />
//       <GradientProgressRing
//         color={colors.greenShades.gShadesGreen_1}
//         completePercent={progress}
//       />
//       <View style={styles.progressText}>
//         <OutlinedText variant="h1-pro">{progress}</OutlinedText>
//       </View>
//     </View>
//   );
// };

// export default ScoreDetailScreen;
