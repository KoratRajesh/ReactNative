// import {
//   BehaviorScoreStatus,
//   MemeSwipeSection,
//   ProfileQualitySection,
//   TrustSafetySection,
// } from '@api/v2/users/behaviourScore/types';
// import {
//   BotIcon,
//   BottomSheet,
//   BottomSheetRef,
//   DashedLine,
//   Show,
//   StyledText,
// } from '@components';
// import FastImage from '@d11/react-native-fast-image';
// import { colors } from '@foundation';
// import {
//   useAiProfileFeatureStatus,
//   useAiProfileVisibilityBits,
//   useBehaviourScore,
//   useUserDetailsQuery,
// } from '@hooks';
// import { AnalyticsManager, EventEnum } from '@managers';
// import { LinearGradient } from 'expo-linear-gradient';
// import { useEffect, useMemo, useRef, useState } from 'react';
// import { Pressable, View } from 'react-native';
// import { FlatList } from 'react-native-gesture-handler';
// import { ProgressRing } from '../../../UserProfile/screens/UserProfileOverview/components';
// import { ScoringCriteriaType } from '../../types';
// import ScoringCriteriaDetailSheet from '../ScoringCriteriaDetailSheet';
// import StatusChip from '../StatusChip';
// import styles from './styles';

// const womenPositive = '@images/behaviour-score/men-trust-positive.webp';
// const womenNegative = '@images/behaviour-score/men-trust-negative.webp';
// const menPositive = '@images/behaviour-score/women-trust-positive.webp';
// const menNegative = '@images/behaviour-score/women-trust-negative.webp';

// const menProfileQualityLow =
//   'Complete your profile to get more likes than usual.';
// const womenProfileQualityLow =
//   'Complete your profile to get better quality matches.';

// const menMemeSwipesLow = 'Swipe 10+ memes daily to help us match you faster';
// const womenMemeSwipesLow = 'Swipe 10+ memes daily to help us match you better';

// const insightsData = [
//   {
//     id: 1,
//     type: ScoringCriteriaType.ProfileQuality,
//     title: 'Profile rating',
//     status: '',
//     descriptionGood: 'Your profile quality is top notch. Well done!',
//     descriptionLow: '',
//     negativeImage: '',
//     positiveImage: '',
//   },
//   {
//     id: 2,
//     type: ScoringCriteriaType.MemeSwipes,
//     title: 'Meme swipes',
//     status: '',
//     descriptionGood:
//       'Great! Keep swiping regularly. It helps us learn your vibe.',
//     descriptionLow: '',
//     negativeImage: require('@images/behaviour-score/meme-negative.webp'),
//     positiveImage: require('@images/behaviour-score/meme-positive.webp'),
//   },
//   {
//     id: 3,
//     type: ScoringCriteriaType.TrustSafety,
//     title: 'Trust & Safety',
//     status: '',
//     descriptionGood: 'So far so good. Stay away from inappropriate behavior.',
//     descriptionLow:
//       'Inappropriate behavior detected. This might get you banned.',
//     negativeImage: require(menNegative),
//     positiveImage: require(menPositive),
//   },
// ];

// const ScoringCriteriaDetails = ({
//   onTapScore,
//   onPressAiNudge,
// }: {
//   onTapScore: () => void;
//   onPressAiNudge: () => void;
// }) => {
//   const [insightsDataState, setInsightsDataState] =
//     useState<typeof insightsData>(insightsData);
//   const scoringCriteriaDetailSheetRef = useRef<BottomSheetRef>(null);
//   const { data: behaviourScoreData } = useBehaviourScore();
//   const { data: userData } = useUserDetailsQuery();

//   const [type, setType] = useState<ScoringCriteriaType>(
//     ScoringCriteriaType.ProfileQuality
//   );
//   const isMale = userData?.gender === 'Male';
//   const [title, setTitle] = useState('');
//   const {
//     isAiForProfileVisible,
//     isAiTagOnPromptVisible,
//     isAiTagOnPhotosVisible,
//   } = useAiProfileVisibilityBits();
//   const onPressTileNudge = (
//     criteriaType: ScoringCriteriaType,
//     title: string
//   ) => {
//     AnalyticsManager.logEvent({
//       eventType: EventEnum.EditProfileInterventionPrompt,
//       eventName: 'Update Profile Nudge Clicked',
//       properties: {
//         action: 'improve_with_ai',
//         type: 'profile_rating',
//         is_ai_tag_visible: true,
//         is_ai_for_profile_visible: isAiForProfileVisible,
//         is_ai_tag_on_prompt_visible: isAiTagOnPromptVisible,
//         is_ai_tag_on_photos_visible: isAiTagOnPhotosVisible,
//       },
//     });
//     console.log(criteriaType, title);
//     onPressAiNudge();
//   };

//   const onPressTile = (criteriaType: ScoringCriteriaType, title: string) => {
//     setTitle(title);
//     setType(criteriaType);
//     AnalyticsManager.logEvent({
//       eventType: EventEnum.BehaviourScore,
//       eventName: criteriaType,
//     });
//     scoringCriteriaDetailSheetRef.current?.present();
//   };
//   const getType = (
//     type: ScoringCriteriaType
//   ):
//     | ProfileQualitySection
//     | MemeSwipeSection
//     | TrustSafetySection
//     | undefined => {
//     switch (type) {
//       case ScoringCriteriaType.ProfileQuality:
//         return behaviourScoreData?.sectionWiseScores?.profileQuality;
//       case ScoringCriteriaType.MemeSwipes:
//         return behaviourScoreData?.sectionWiseScores?.memeSwipe;
//       case ScoringCriteriaType.TrustSafety:
//         return behaviourScoreData?.sectionWiseScores?.trustSafety;
//     }
//   };

//   useEffect(() => {
//     const data = behaviourScoreData?.sectionWiseScores;
//     insightsData[0].descriptionLow = isMale
//       ? menProfileQualityLow
//       : womenProfileQualityLow;
//     insightsData[0].status =
//       data?.profileQuality?.status === BehaviorScoreStatus.GOOD
//         ? 'Good'
//         : 'Low';

//     insightsData[1].status =
//       data?.memeSwipe?.status === BehaviorScoreStatus.GOOD ? 'Good' : 'Low';
//     insightsData[1].descriptionLow = isMale
//       ? menMemeSwipesLow
//       : womenMemeSwipesLow;

//     insightsData[2].status =
//       data?.trustSafety?.status === BehaviorScoreStatus.GOOD ? 'Good' : 'Low';
//     insightsData[2].positiveImage = isMale
//       ? require(menPositive)
//       : require(womenPositive);
//     insightsData[2].negativeImage = isMale
//       ? require(menNegative)
//       : require(womenNegative);
//     setInsightsDataState([...insightsData]);
//   }, [behaviourScoreData?.sectionWiseScores, isMale]);

//   const onTapScoreDetails = () => {
//     scoringCriteriaDetailSheetRef.current?.dismiss();
//     onTapScore();
//   };

//   const { data: percentComplete = 10 } = useUserDetailsQuery({
//     select: (data) => data.profileCompletionPercentage,
//   });

//   const { data } = useUserDetailsQuery();
//   const totalPromts = (data?.bioPromptResponses ?? []).length;
//   const allPhotos = useMemo(() => {
//     return data?.userMedia ?? [];
//   }, [data?.userMedia]);
//   const { aiProfileAssistantAvailable } = useAiProfileFeatureStatus();
//   const showNudge =
//     percentComplete < 80 &&
//     ((aiProfileAssistantAvailable && allPhotos.length < 4) ||
//       totalPromts === 0);

//   return (
//     <>
//       <View style={styles.wrapper}>
//         <View style={styles.insideWrap}>
//           <FastImage
//             source={require('@images/behaviour-score/meter.webp')}
//             style={styles.meterIcon}
//           />
//           <StyledText variant="h3">Rating criteria</StyledText>
//         </View>
//         <FlatList
//           data={insightsDataState}
//           keyExtractor={(item) => item.id.toString()}
//           scrollEnabled={false}
//           renderItem={({ item, index }) => (
//             <InsightCard
//               index={index}
//               item={item}
//               bottomNudge={
//                 item.id === 1 && showNudge
//                   ? 'IMPROVE WITH SCHMOOZE AI'
//                   : undefined
//               }
//               onPress={() => onPressTile(item.type, item.title)}
//               onPressNudge={() => onPressTileNudge(item.type, item.title)}
//             />
//           )}
//         />
//       </View>
//       <BottomSheet ref={scoringCriteriaDetailSheetRef}>
//         <ScoringCriteriaDetailSheet
//           title={title}
//           type={type}
//           typeData={getType(type)}
//           onClose={() => scoringCriteriaDetailSheetRef.current?.dismiss()}
//           onTapScore={onTapScoreDetails}
//         />
//       </BottomSheet>
//     </>
//   );
// };

// const InsightCard = ({
//   item,
//   index,
//   onPress,
//   onPressNudge,
//   bottomNudge,
// }: {
//   item: typeof insightsData[0];
//   index: number;
//   onPress: () => void;
//   onPressNudge?: () => void;
//   bottomNudge?: string;
// }) => {
//   const isLast = index === insightsData.length - 1;
//   const isGood = item.status === 'Good';
//   const number = index + 1;
//   const wrapStyle =
//     index === 0 ? { paddingTop: 12 } : isLast ? { height: 16 } : {};
//   return (
//     <View
//       style={[
//         styles.infoCardWrapper,
//         bottomNudge !== undefined && { paddingBottom: 24 },
//       ]}
//     >
//       <View style={[styles.leftLineView, wrapStyle]}>
//         <DashedLine
//           axis="vertical"
//           dashColor={colors.divider.dividerBlueDiv}
//           dashGap={4}
//           dashLength={6}
//           style={{ flex: 1 }}
//           dashStyle={{
//             borderRadius: 1.2,
//           }}
//         />
//         <View style={styles.tileNumber}>
//           <StyledText style={styles.tileNumberText} variant="c1-m">
//             {number}
//           </StyledText>
//         </View>
//       </View>
//       <View style={{ flex: 1 }}>
//         <Show when={bottomNudge !== undefined}>
//           <Pressable style={styles.aiPickerWrap} onPress={onPressNudge}>
//             <LinearGradient
//               colors={['#03253A', '#093B5D']}
//               style={styles.gradientBg}
//             />
//             <View style={{ flexDirection: 'row', gap: 4 }}>
//               <BotIcon color={colors.background.tidalGreen} size={12} />
//               <StyledText style={styles.aiPickerTetx}>{bottomNudge}</StyledText>
//             </View>
//           </Pressable>
//         </Show>
//         <Pressable
//           style={[styles.cardInfoWrapper, { marginBottom: isLast ? 0 : 24 }]}
//           onPress={onPress}
//         >
//           <View style={styles.infoCard}>
//             <View style={styles.cardContent}>
//               <View style={styles.cardLeft}>
//                 <View style={styles.cardTitleWrap}>
//                   <StyledText style={styles.cardTitle} variant="h4">
//                     {item.title}
//                   </StyledText>
//                   <StatusChip status={item.status} />
//                 </View>
//                 <StyledText style={styles.cardDescription} variant="b2-m">
//                   {isGood ? item.descriptionGood : item.descriptionLow}
//                 </StyledText>
//               </View>
//               <View style={styles.cardRight}>
//                 <Show
//                   when={item.type === ScoringCriteriaType.ProfileQuality}
//                   fallback={
//                     <FastImage
//                       source={isGood ? item.positiveImage : item.negativeImage}
//                       style={styles.cardImage}
//                     />
//                   }
//                 >
//                   <View style={styles.progressWrapper}>
//                     <Avatar />
//                     <FastImage
//                       resizeMode="contain"
//                       source={require('@images/behaviour-score/name-shimmer.webp')}
//                       style={styles.nameShimmer}
//                     />
//                   </View>
//                 </Show>
//               </View>
//             </View>
//           </View>
//         </Pressable>
//       </View>
//     </View>
//   );
// };

// const Avatar = () => {
//   const { data: percentComplete = 10 } = useUserDetailsQuery({
//     select: (data) => data.profileCompletionPercentage,
//   });
//   const { data } = useUserDetailsQuery();

//   return (
//     <View style={styles.imageTile}>
//       <ProgressRing
//         completePercent={percentComplete}
//         style={styles.percentRing}
//       />
//       <FastImage
//         style={styles.image}
//         source={{
//           uri:
//             (data && data.userMedia.length > 0
//               ? data.userMedia[0]?.photoUrl
//               : '') ?? '',
//         }}
//       />
//       <View style={styles.tagWrapper}>
//         <StyledText style={styles.progressText} variant="c2-m">
//           {`${percentComplete}%`}
//         </StyledText>
//       </View>
//     </View>
//   );
// };

// export default ScoringCriteriaDetails;
