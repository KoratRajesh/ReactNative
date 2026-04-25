// import { colors } from '@foundation';
// import { Pressable, View } from 'react-native';
// import styles from './styles';
// import { Show, StyledText } from '@components';
// import FastImage, { Source } from '@d11/react-native-fast-image';
// import { Props } from './types';
// import {
//   BoostScorActionType,
//   ScoreCheckListProps,
//   ScoringCriteriaType,
// } from '../../types';
// import { FlatList } from 'react-native-gesture-handler';
// import ScoreCheckListTile from '../ScoreCheckListTile';
// import InstructionWidget from '../InstructionWidget';
// import {
//   MemeSwipeSection,
//   ProfileQualitySection,
//   TrustSafetySection,
// } from '@api/v2/users/behaviourScore/types';
// import StatusChip from '../StatusChip';
// import { LinearGradient } from 'expo-linear-gradient';

// const renderItem = ({ item }: { item: ScoreCheckListProps }) => {
//   return (
//     <ScoreCheckListTile
//       highlightedWords={item.highlightedWords}
//       isGreen={item.isGreen}
//       score={item.score}
//       title={item.title}
//     />
//   );
// };

// const ScoringCriteriaDetailSheet = ({
//   type,
//   title,
//   typeData,
//   onClose,
//   onTapScore,
// }: Props) => {
//   const getItems = (): {
//     title: string;
//     icon: Source;
//     description: string;
//     action: BoostScorActionType;
//   }[] => {
//     const result: {
//       title: string;
//       icon: Source;
//       description: string;
//       action: BoostScorActionType;
//     }[] = [];
//     switch (type) {
//       case ScoringCriteriaType.ProfileQuality:
//         {
//           const profleCompletionDescription =
//             (typeData as ProfileQualitySection)?.profileCompletion
//               ?.improvable || 0;
//           const facePhotoUploadDescription =
//             (typeData as ProfileQualitySection)?.facePhotoUpload?.improvable ||
//             0;
//           const matchAgeRangeDescription =
//             (typeData as ProfileQualitySection)?.matchAgeRange?.improvable || 0;
//           if (profleCompletionDescription > 0) {
//             result.push({
//               title: 'Update profile',
//               icon: require('@assets/images/behaviour-score/edit.webp'),
//               description: profleCompletionDescription
//                 ? '+' + String(profleCompletionDescription)
//                 : '+',
//               action: BoostScorActionType.updateProfile,
//             });
//           }
//           if (facePhotoUploadDescription > 0) {
//             result.push({
//               title: 'Upload your photos',
//               icon: require('@assets/images/behaviour-score/user.webp'),
//               description: facePhotoUploadDescription
//                 ? '+' + String(facePhotoUploadDescription)
//                 : '',
//               action: BoostScorActionType.uploadPhotos,
//             });
//           }
//           if (matchAgeRangeDescription > 0) {
//             result.push({
//               title: 'Adjust match age range',
//               icon: require('@assets/images/behaviour-score/matches.webp'),
//               description: matchAgeRangeDescription
//                 ? '+' + String(matchAgeRangeDescription)
//                 : '',
//               action: BoostScorActionType.ageRange,
//             });
//           }
//         }
//         break;
//       case ScoringCriteriaType.MemeSwipes:
//         {
//           const normalMemeSwipeDescription =
//             (typeData as MemeSwipeSection)?.normalMemeSwipe?.improvable || 0;
//           if (normalMemeSwipeDescription > 0) {
//             result.push({
//               title: 'Swipe a few memes now',
//               icon: require('@assets/images/behaviour-score/swipe.webp'),
//               description: normalMemeSwipeDescription
//                 ? '+' + String(normalMemeSwipeDescription)
//                 : '',
//               action: BoostScorActionType.swipeMemes,
//             });
//           }
//         }
//         break;
//       case ScoringCriteriaType.TrustSafety:
//         {
//           const profileVerificationSuccessDescription =
//             (typeData as TrustSafetySection)?.profileVerificationSuccess
//               ?.improvable || 0;
//           if (profileVerificationSuccessDescription > 0) {
//             result.push({
//               title: 'Verify your profile',
//               icon: require('@assets/images/behaviour-score/verification.webp'),
//               description: profileVerificationSuccessDescription
//                 ? '+' + String(profileVerificationSuccessDescription)
//                 : '',
//               action: BoostScorActionType.verifyProfile,
//             });
//           }
//         }
//         break;
//     }
//     return result;
//   };
//   const boosList = getItems();

//   const getCheckList = (): ScoreCheckListProps[] => {
//     const result: ScoreCheckListProps[] = [];
//     switch (type) {
//       case ScoringCriteriaType.ProfileQuality:
//         {
//           const data = (typeData as ProfileQualitySection) ?? null;
//           result.push({
//             isGreen: data?.profileCompletion?.checklistState === 'GOOD',
//             score: data?.profileCompletion?.checklistScore ?? '0',
//             title: data?.profileCompletion?.tileText ?? '',
//             highlightedWords: data?.profileCompletion?.highlightedWords ?? [],
//           });
//           result.push({
//             isGreen: data?.matchAgeRange?.checklistState === 'GOOD',
//             score: data?.matchAgeRange?.checklistScore ?? '0',
//             title: data?.matchAgeRange?.tileText ?? '',
//             highlightedWords: data?.matchAgeRange?.highlightedWords ?? [],
//           });
//           result.push({
//             isGreen: data?.facePhotoUpload?.checklistState === 'GOOD',
//             score: data?.facePhotoUpload?.checklistScore ?? '0',
//             title: data?.facePhotoUpload?.tileText ?? '',
//             highlightedWords: data?.facePhotoUpload?.highlightedWords ?? [],
//           });
//         }
//         break;
//       case ScoringCriteriaType.MemeSwipes:
//         {
//           const data = (typeData as MemeSwipeSection) ?? null;
//           result.push({
//             isGreen: data?.normalMemeSwipe?.checklistState === 'GOOD',
//             score: data?.normalMemeSwipe?.checklistScore ?? '0',
//             title: data?.normalMemeSwipe?.tileText ?? '',
//             highlightedWords: data?.normalMemeSwipe?.highlightedWords ?? [],
//           });
//           result.push({
//             isGreen: data?.rageMemeSwipe?.checklistState === 'GOOD',
//             score: data?.rageMemeSwipe?.checklistScore ?? '0',
//             title: data?.rageMemeSwipe?.tileText ?? '',
//             highlightedWords: data?.rageMemeSwipe?.highlightedWords ?? [],
//           });
//           result.push({
//             isGreen: data?.unidirectionalMemeSwipe?.checklistState === 'GOOD',
//             score: data?.unidirectionalMemeSwipe?.checklistScore ?? '0',
//             title: data?.unidirectionalMemeSwipe?.tileText ?? '',
//             highlightedWords:
//               data?.unidirectionalMemeSwipe?.highlightedWords ?? [],
//           });
//         }
//         break;
//       case ScoringCriteriaType.TrustSafety:
//         {
//           const data = (typeData as TrustSafetySection) ?? null;
//           result.push({
//             isGreen:
//               data?.profileVerificationSuccess?.checklistState === 'GOOD',
//             score: data?.profileVerificationSuccess?.checklistScore ?? '0',
//             title: data?.profileVerificationSuccess?.tileText ?? '',
//             highlightedWords:
//               data?.profileVerificationSuccess?.highlightedWords ?? [],
//           });
//           result.push({
//             isGreen: data?.profileReports?.checklistState === 'GOOD',
//             score: data?.profileReports?.checklistScore ?? '0',
//             title: data?.profileReports?.tileText ?? '',
//             highlightedWords: data?.profileReports?.highlightedWords ?? [],
//           });
//           result.push({
//             isGreen: data?.inappropriateMessage?.checklistState === 'GOOD',
//             score: data?.inappropriateMessage?.checklistScore ?? '0',
//             title: data?.inappropriateMessage?.tileText ?? '',
//             highlightedWords:
//               data?.inappropriateMessage?.highlightedWords ?? [],
//           });
//         }
//         break;
//     }
//     return result;
//   };
//   let sectionScore = typeData?.sectionSum?.toString() || '0';
//   if (typeData?.maxSectionScore) {
//     sectionScore += '/' + typeData.maxSectionScore;
//   }
//   return (
//     <View style={styles.wrapper}>
//       <View style={styles.header}>
//         <Pressable onPress={onTapScore}>
//           <View style={styles.progressView}>
//             <LinearGradient
//               colors={['#00CDA4', '#E0E069', '#FE8600']}
//               end={{ y: 0, x: 0 }}
//               start={{ x: 1, y: 0 }}
//               style={styles.progressBg}
//             />
//             <View style={styles.progressInfoView}>
//               <LinearGradient
//                 colors={['#03253A', '#093B5D']}
//                 end={{ y: 1, x: 0 }}
//                 start={{ x: 0, y: 0 }}
//                 style={styles.progressBg}
//               />
//               <StyledText
//                 style={{ color: colors.background.white }}
//                 variant="c1-m"
//               >
//                 {sectionScore}
//               </StyledText>
//             </View>
//           </View>
//         </Pressable>
//         <View style={styles.headerInside}>
//           <StyledText variant="h3">{title}</StyledText>
//           <StatusChip status={typeData?.status == 'LOW' ? 'Low' : 'Good'} />
//         </View>
//       </View>
//       <Show when={boosList.length > 0}>
//         <InstructionWidget
//           heading={'Boost your rating'}
//           items={boosList}
//           onTapAction={onClose}
//         />
//       </Show>
//       <View style={styles.checkListWrap}>
//         <View style={styles.checkListTitle}>
//           <FastImage
//             source={require('@images/common/checklist-Icon.webp')}
//             style={styles.checkListIcon}
//           />
//           <StyledText variant="h4">Checklist</StyledText>
//         </View>
//         <FlatList
//           contentContainerStyle={styles.listWrapper}
//           data={getCheckList()}
//           renderItem={renderItem}
//           scrollEnabled={false}
//           showsVerticalScrollIndicator={false}
//         />
//       </View>
//     </View>
//   );
// };

// export default ScoringCriteriaDetailSheet;
