// import { LinearGradient } from 'expo-linear-gradient';
// import { Pressable, View } from 'react-native';
// import styles from './styles';
// import { Props } from './types';
// import {
//   Divider,
//   HighlightedText,
//   OutlinedText,
//   ScoreMeter,
//   StyledText,
// } from '@components';
// import { colors } from '@foundation';
// import { useBehaviourScore } from '@hooks';
// import { getBehaviorScoreData } from '@navigation/helpers/BehaviorScore';
// import { GradientProgressRing } from '@navigation/flows/PostOnboarding/screens/BehaviorScore/components';

// const BehaviorScore = ({ onPress, highlightedBorder }: Props) => {
//   const { data: behaviourScoreData } = useBehaviourScore();

//   const { highlightedWords, title } = getBehaviorScoreData(behaviourScoreData);
//   return (
//     <View style={styles.headerWrap}>
//       <StyledText style={styles.title} variant="h4">
//         Your profile performance
//       </StyledText>
//       <Pressable
//         style={[
//           styles.wrapper,
//           highlightedBorder && {
//             borderColor: colors.semantics.cinnamonRed,
//             borderWidth: 2,
//           },
//         ]}
//         onPress={onPress}
//       >
//         <View style={styles.contentWrap}>
//           <View style={styles.infoWrap}>
//             <ProgressView
//               progress={behaviourScoreData?.userBehaviourScore ?? 0}
//             />
//             <HighlightedText
//               color={colors.primary.blueShadesBlue_4}
//               colorVariant="b2-m"
//               coloredWords={highlightedWords}
//               normalColor={colors.typography.onyx}
//               numberOfLines={2}
//               style={styles.infoText}
//               text={title}
//               variant="b2-m"
//             />
//           </View>
//         </View>
//         <Divider color={colors.divider.dividerWhiteDiv} />
//         <View style={styles.footerWrap}>
//           <ScoreMeter
//             color={colors.primary.yaleBlue}
//             fillColor={colors.primary.yaleBlue}
//           />
//           <StyledText style={{ color: colors.primary.yaleBlue }} variant="b2-m">
//             PROFILE RATING
//           </StyledText>
//         </View>
//       </Pressable>
//     </View>
//   );
// };

// const ProgressView = ({ progress }: { progress: number }) => {
//   return (
//     <View style={styles.progressWrapper}>
//       <LinearGradient
//         colors={['#03253A', '#093B5D']}
//         style={styles.progressBg}
//       />
//       <GradientProgressRing
//         color={colors.greenShades.gShadesGreen_1}
//         completePercent={progress}
//       />
//       <View style={styles.progressText}>
//         <OutlinedText outlineThickness={1.2} variant="b1-m">
//           {progress}
//         </OutlinedText>
//       </View>
//     </View>
//   );
// };

// export default BehaviorScore;
