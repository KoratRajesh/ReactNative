import { colors } from '@foundation';
import { View } from 'react-native';
import styles from './styles';
import { Show, StyledText } from '@components';
import FastImage, { Source } from '@d11/react-native-fast-image';
import { Props } from './types';
import {
  BoostScorActionType,
  ScoreCheckListProps,
  ScoringCriteriaType,
} from '../../types';
import { FlatList } from 'react-native-gesture-handler';
import ScoreCheckListTile from '../ScoreCheckListTile';
import InstructionWidget from '../InstructionWidget';
import {
  MemeSwipeSection,
  ProfileQualitySection,
  TrustSafetySection,
} from '@api/v2/users/behaviourScore/types';
import StatusChip from '../StatusChip';
import { GradientBorderCircle } from '../../../UserProfile/screens/UserProfileOverview/components';
import { useUserDetailsQuery } from '@hooks';
import { getAge } from '@utils';

const renderItem = ({ item }: { item: ScoreCheckListProps }) => {
  return (
    <ScoreCheckListTile
      color={item.color}
      infoText={item.infoText}
      infoTextArray={item.infoTextArray}
      score={item.score}
    />
  );
};

const ScoringCriteriaDetailSheet = ({ type, typeData, onClose }: Props) => {
  const { data: userData } = useUserDetailsQuery();
  const getItems = (): {
    title: string;
    icon: Source;
    description: string;
    action: BoostScorActionType;
  }[] => {
    const result: {
      title: string;
      icon: Source;
      description: string;
      action: BoostScorActionType;
    }[] = [];
    switch (type) {
      case ScoringCriteriaType.ProfileQuality:
        {
          const profleCompletionDescription =
            (typeData as ProfileQualitySection)?.profileCompletion
              ?.improvable || 0;
          const facePhotoUploadDescription =
            (typeData as ProfileQualitySection)?.facePhotoUpload?.improvable ||
            0;
          const matchAgeRangeDescription =
            (typeData as ProfileQualitySection)?.matchAgeRange?.improvable || 0;
          if (profleCompletionDescription > 0) {
            result.push({
              title: 'Update profile',
              icon: require('@assets/images/behaviour-score/edit.webp'),
              description: profleCompletionDescription
                ? '+' + String(profleCompletionDescription)
                : '+',
              action: BoostScorActionType.updateProfile,
            });
          }
          if (facePhotoUploadDescription > 0) {
            result.push({
              title: 'Upload your photos',
              icon: require('@assets/images/behaviour-score/user.webp'),
              description: facePhotoUploadDescription
                ? '+' + String(facePhotoUploadDescription)
                : '',
              action: BoostScorActionType.uploadPhotos,
            });
          }
          if (matchAgeRangeDescription > 0) {
            result.push({
              title: 'Adjust match age range',
              icon: require('@assets/images/behaviour-score/matches.webp'),
              description: matchAgeRangeDescription
                ? '+' + String(matchAgeRangeDescription)
                : '',
              action: BoostScorActionType.ageRange,
            });
          }
        }
        break;
      case ScoringCriteriaType.MemeSwipes:
        {
          const normalMemeSwipeDescription =
            (typeData as MemeSwipeSection)?.normalMemeSwipe?.improvable || 0;
          if (normalMemeSwipeDescription > 0) {
            result.push({
              title: 'Swipe a few memes now',
              icon: require('@assets/images/behaviour-score/swipe.webp'),
              description: normalMemeSwipeDescription
                ? '+' + String(normalMemeSwipeDescription)
                : '',
              action: BoostScorActionType.swipeMemes,
            });
          }
        }
        break;
      case ScoringCriteriaType.TrustSafety:
        {
          const profileVerificationSuccessDescription =
            (typeData as TrustSafetySection)?.profileVerificationSuccess
              ?.improvable || 0;
          if (profileVerificationSuccessDescription > 0) {
            result.push({
              title: 'Verify your profile',
              icon: require('@assets/images/behaviour-score/verification.webp'),
              description: profileVerificationSuccessDescription
                ? '+' + String(profileVerificationSuccessDescription)
                : '',
              action: BoostScorActionType.verifyProfile,
            });
          }
        }
        break;
    }
    return result;
  };
  const boosList = getItems();

  const getAgeRangeWarningMessage = (): string => {
    if (!userData) return '';
    const age = getAge(userData.dob) ?? 0;
    const minAge = userData.matchWithMinAge;
    const maxAge = userData.matchWithMaxAge;

    const gapFromUserMin = Math.abs(age - minAge);
    const gapFromUserMax = Math.abs(maxAge - age);
    const ageRange = maxAge - minAge;
    if (gapFromUserMin > 7 || gapFromUserMax > 7) {
      return `You're ${age} but you’re looking for ${minAge}-${maxAge}? Set age near ${age} for safer matches.`;
    }
    if (ageRange > 7) {
      return `You’re looking for ${minAge}-${maxAge}? Age range is too wide for quality matching.`;
    }
    return `Perfect! You’ve picked a great match range 👍`;
  };
  const getCheckList = (): {
    color: string;
    score: string;
    infoText: string;
  }[] => {
    const result: ScoreCheckListProps[] = [];
    switch (type) {
      case ScoringCriteriaType.ProfileQuality:
        {
          const profileChecklistScore =
            (typeData as ProfileQualitySection)?.profileCompletion
              ?.checklistScore || 0;
          const profilelistState =
            (typeData as ProfileQualitySection)?.profileCompletion
              ?.checklistState || 'LOW';
          const matchAgeRangeChecklistScore =
            (typeData as ProfileQualitySection)?.matchAgeRange
              ?.checklistScore || 0;
          const matchAgeRangeChecklistState =
            (typeData as ProfileQualitySection)?.matchAgeRange
              ?.checklistState || 'LOW';
          const profileCompletionImprovable =
            (typeData as ProfileQualitySection)?.profileCompletion
              ?.improvable || 0;
          const facePhotoUploadChecklistScore =
            (typeData as ProfileQualitySection)?.facePhotoUpload
              ?.checklistScore || 0;
          const facePhotoUploadChecklistState =
            (typeData as ProfileQualitySection)?.facePhotoUpload
              ?.checklistState || 'LOW';
          const facePhotoUploadImprovable =
            (typeData as ProfileQualitySection)?.facePhotoUpload?.improvable ||
            0;
          let infoText = '';
          if (profileCompletionImprovable === 0) {
            infoText = 'Woohoo! Your completed profile is in the top 5%  🎉';
          } else {
            if (userData?.gender?.toLowerCase() === 'male') {
              infoText = 'Complete your profile to get more likes than usual';
            } else {
              infoText =
                'Complete your profile to get better matches than usual';
            }
          }
          result.push({
            color:
              profilelistState === 'GOOD'
                ? colors.semantics.aquaGreen
                : colors.semantics.cinnamonRedRed_1,
            score: profileChecklistScore.toString(),
            infoText: infoText,
          });
          result.push({
            color:
              matchAgeRangeChecklistState === 'GOOD'
                ? colors.semantics.aquaGreen
                : colors.semantics.cinnamonRedRed_1,
            score: matchAgeRangeChecklistScore.toString(),
            infoText: getAgeRangeWarningMessage(),
          });
          result.push({
            color:
              facePhotoUploadChecklistState === 'GOOD'
                ? colors.semantics.aquaGreen
                : colors.semantics.cinnamonRedRed_1,
            score: facePhotoUploadChecklistScore.toString(),
            infoText:
              facePhotoUploadImprovable == 0
                ? 'Yayy! Well done adding photos, your profile is now 10x better.'
                : 'Clear face photos = 10x higher matches. Upload now!',
          });
        }
        break;
      case ScoringCriteriaType.MemeSwipes:
        {
          const normalMemeChecklistScore =
            (typeData as MemeSwipeSection)?.normalMemeSwipe?.checklistScore ||
            0;
          const normalMemeChecklistState =
            (typeData as MemeSwipeSection)?.normalMemeSwipe?.checklistState ||
            'LOW';
          const notmalMemeChecklistImprovable =
            (typeData as MemeSwipeSection)?.normalMemeSwipe?.improvable || 0;
          const unidirectionalMemeChecklistScore =
            (typeData as MemeSwipeSection)?.unidirectionalMemeSwipe
              ?.checklistScore || 0;
          const unidirectionalMemeChecklistState =
            (typeData as MemeSwipeSection)?.unidirectionalMemeSwipe
              ?.checklistState || 'LOW';
          const unidirectionalMemeChecklistImprovable =
            (typeData as MemeSwipeSection)?.unidirectionalMemeSwipe
              ?.improvable || 0;
          const rageMemeChecklistScore =
            (typeData as MemeSwipeSection)?.rageMemeSwipe?.checklistScore || 0;
          const rageMemeChecklistState =
            (typeData as MemeSwipeSection)?.rageMemeSwipe?.checklistState ||
            'LOW';
          const rageMemeChecklistImprovable =
            (typeData as MemeSwipeSection)?.rageMemeSwipe?.improvable || 0;
          if (notmalMemeChecklistImprovable === 0) {
            result.push({
              color:
                normalMemeChecklistState === 'GOOD'
                  ? colors.semantics.aquaGreen
                  : colors.semantics.cinnamonRedRed_1,
              score: normalMemeChecklistScore.toString(),
              infoText:
                'Great job swiping memes today. We are learning your humor & trends.',
            });
          } else {
            result.push({
              color:
                normalMemeChecklistState === 'GOOD'
                  ? colors.semantics.aquaGreen
                  : colors.semantics.cinnamonRedRed_1,
              score: normalMemeChecklistScore.toString(),
              infoText:
                'Swipe 10+ memes daily to help us learn your vibe for better matches',
            });
          }
          if (rageMemeChecklistImprovable === 0) {
            result.push({
              color:
                rageMemeChecklistState === 'GOOD'
                  ? colors.semantics.aquaGreen
                  : colors.semantics.cinnamonRedRed_1,
              score: rageMemeChecklistScore.toString(),
              infoText: 'Don’t swipe memes in a rush. React  honestly!',
            });
          } else {
            result.push({
              color:
                rageMemeChecklistState === 'GOOD'
                  ? colors.semantics.aquaGreen
                  : colors.semantics.cinnamonRedRed_1,
              score: rageMemeChecklistScore.toString(),
              infoText:
                'Rushed swipes detected. swiping too quickly will affect your match quality',
            });
          }
          if (unidirectionalMemeChecklistImprovable === 0) {
            result.push({
              color:
                unidirectionalMemeChecklistState === 'GOOD'
                  ? colors.semantics.aquaGreen
                  : colors.semantics.cinnamonRedRed_1,
              score: unidirectionalMemeChecklistScore.toString(),
              infoText: '',
              infoTextArray: [
                {
                  text: 'We have 3 meme swipes ',
                },
                {
                  text: 'Lol ',
                  style: { color: colors.semantics.aquaGreen },
                },
                {
                  text: '➡️ ',
                },
                {
                  text: 'Meh ',
                  style: { color: colors.semantics.cinnamonRed },
                },
                {
                  text: '⬅️ ',
                },
                {
                  text: 'Relate ',
                  style: { color: colors.primary.blueShadesBlue_4 },
                },
                {
                  text: 'try all! Show us your taste',
                },
              ],
            });
          } else {
            result.push({
              color:
                unidirectionalMemeChecklistState === 'GOOD'
                  ? colors.semantics.aquaGreen
                  : colors.semantics.cinnamonRedRed_1,
              score: unidirectionalMemeChecklistScore.toString(),
              infoText: '',
              infoTextArray: [
                {
                  text: 'Only one swipe direction detected. Did you know there are 3 swipe gestures ',
                },
                {
                  text: 'Lol ',
                  style: { color: colors.semantics.aquaGreen },
                },
                {
                  text: '➡️ ',
                },
                {
                  text: 'Meh ',
                  style: { color: colors.semantics.cinnamonRed },
                },
                {
                  text: '⬅️ ',
                },
                {
                  text: 'Relate',
                  style: { color: colors.primary.blueShadesBlue_4 },
                },
                {
                  text: '⬆️',
                },
              ],
            });
          }
        }
        break;
      case ScoringCriteriaType.TrustSafety:
        {
          const trustSafetyInappropriateMessageChecklistScore =
            (typeData as TrustSafetySection)?.inappropriateMessage
              ?.checklistScore || 0;
          const trustSafetyInappropriateMessageChecklistState =
            (typeData as TrustSafetySection)?.inappropriateMessage
              ?.checklistState || 'LOW';
          const trustSafetyInappropriateMessageImprovable =
            (typeData as TrustSafetySection)?.inappropriateMessage
              ?.improvable || 0;

          const trustSafetyProfileVerificationSuccessChecklistScore =
            (typeData as TrustSafetySection)?.profileVerificationSuccess
              ?.checklistScore || 0;
          const trustSafetyProfileVerificationSuccessChecklistState =
            (typeData as TrustSafetySection)?.profileVerificationSuccess
              ?.checklistState || 'LOW';
          const trustSafetyProfileVerificationAttemptsChecklistScore =
            (typeData as TrustSafetySection)?.profileVerificationAttempts
              ?.checklistScore || 0;
          const trustSafetyProfileVerificationAttemptsChecklistState =
            (typeData as TrustSafetySection)?.profileVerificationAttempts
              ?.checklistState || 'LOW';
          const trustSafetyProfileReportedChecklistScore =
            (typeData as TrustSafetySection)?.profileReports?.checklistScore ||
            0;
          const trustSafetyProfileReportedChecklistState =
            (typeData as TrustSafetySection)?.profileReports?.checklistState ||
            'LOW';
          const trustSafetyProfileReportedImprovable =
            (typeData as TrustSafetySection)?.profileReports?.improvable || 0;
          //profile verified

          const profileVerificationAttemptCurrentScrore = (
            typeData as TrustSafetySection
          )?.profileVerificationAttempts?.currentScore;
          const profileVerificationSuccessCurrentScore = (
            typeData as TrustSafetySection
          )?.profileVerificationSuccess?.currentScore;
          if (
            profileVerificationSuccessCurrentScore > 0 &&
            profileVerificationAttemptCurrentScrore > 0
          ) {
            result.push({
              color:
                trustSafetyProfileVerificationSuccessChecklistState === 'GOOD'
                  ? colors.semantics.aquaGreen
                  : colors.semantics.cinnamonRedRed_1,
              score:
                trustSafetyProfileVerificationSuccessChecklistScore.toString(),
              infoText:
                'Verification completed ✅ Your profile now builds more trust.',
            });
          } else if (
            profileVerificationSuccessCurrentScore > 0 &&
            profileVerificationAttemptCurrentScrore === 0
          ) {
            result.push({
              color:
                trustSafetyProfileVerificationSuccessChecklistState === 'GOOD'
                  ? colors.semantics.aquaGreen
                  : colors.semantics.cinnamonRedRed_1,
              score:
                trustSafetyProfileVerificationSuccessChecklistScore.toString(),
              infoText:
                'Verification completed ✅ Your profile now builds more trust.',
            });
          } else if (
            profileVerificationSuccessCurrentScore === 0 &&
            profileVerificationAttemptCurrentScrore > 0
          ) {
            result.push({
              color:
                trustSafetyProfileVerificationAttemptsChecklistState === 'GOOD'
                  ? colors.semantics.aquaGreen
                  : colors.semantics.cinnamonRedRed_1,
              score:
                trustSafetyProfileVerificationSuccessChecklistScore.toString(),
              infoText:
                'Verify your profile now. Build trust & stand out from the rest.',
            });
          } else if (
            profileVerificationSuccessCurrentScore === 0 &&
            profileVerificationAttemptCurrentScrore === 0
          ) {
            result.push({
              color:
                trustSafetyProfileVerificationSuccessChecklistScore === 'GOOD'
                  ? colors.semantics.aquaGreen
                  : colors.semantics.cinnamonRedRed_1,
              score:
                trustSafetyProfileVerificationAttemptsChecklistScore.toString(),
              infoText:
                'Too many failed attempts. Try verifying with a clearer photo.',
            });
          }
          if (trustSafetyProfileReportedImprovable === 0) {
            result.push({
              color:
                trustSafetyProfileReportedChecklistState === 'GOOD'
                  ? colors.semantics.aquaGreen
                  : colors.semantics.cinnamonRedRed_1,
              score: trustSafetyProfileReportedChecklistScore.toString(),
              infoText: 'No reports so far. Your profile is on track.',
            });
          } else {
            result.push({
              color:
                trustSafetyProfileReportedChecklistState === 'GOOD'
                  ? colors.semantics.aquaGreen
                  : colors.semantics.cinnamonRedRed_1,
              score: trustSafetyProfileReportedChecklistScore.toString(),
              infoText:
                'Multiple people reported you. Improve your behavior or you will get banned',
            });
          }
          if (trustSafetyInappropriateMessageImprovable > 0) {
            result.push({
              color:
                trustSafetyInappropriateMessageChecklistState === 'GOOD'
                  ? colors.semantics.aquaGreen
                  : colors.semantics.cinnamonRedRed_1,
              score: trustSafetyInappropriateMessageChecklistScore.toString(),
              infoText:
                'Be respectful. Sharing inappropriate messages can get you banned.',
            });
          } else {
            result.push({
              color:
                trustSafetyInappropriateMessageChecklistState === 'GOOD'
                  ? colors.semantics.aquaGreen
                  : colors.semantics.cinnamonRedRed_1,
              score: trustSafetyInappropriateMessageChecklistScore.toString(),
              infoText:
                '⚠️ Warning: Inappropriate message detected. Improve your behavior or you will get banned',
            });
          }
        }
        break;
    }
    return result;
  };
  let sectionScore = typeData?.sectionSum?.toString() || '0';
  if (typeData?.maxSectionScore) {
    sectionScore += '/' + typeData.maxSectionScore;
  }
  const title =
    type === ScoringCriteriaType.MemeSwipes ? 'Meme swipe behaviour' : type;
  return (
    <View style={styles.wrapper}>
      <View style={styles.header}>
        <GradientBorderCircle score={sectionScore} variant="c1-m" />
        <View style={styles.headerInside}>
          <StyledText variant="h3">{title}</StyledText>
          <StatusChip status={typeData?.status == 'LOW' ? 'Low' : 'Good'} />
        </View>
      </View>
      <Show when={boosList.length > 0}>
        <InstructionWidget
          heading={'Boost your score now'}
          items={boosList}
          onTapAction={onClose}
        />
      </Show>
      <View style={styles.checkListWrap}>
        <View style={styles.checkListTitle}>
          <FastImage
            source={require('@images/common/checklist-Icon.webp')}
            style={styles.checkListIcon}
          />
          <StyledText variant="h4">Checklist</StyledText>
        </View>
        <FlatList
          contentContainerStyle={styles.listWrapper}
          data={getCheckList()}
          renderItem={renderItem}
          scrollEnabled={false}
          showsVerticalScrollIndicator={false}
        />
      </View>
    </View>
  );
};

export default ScoringCriteriaDetailSheet;
