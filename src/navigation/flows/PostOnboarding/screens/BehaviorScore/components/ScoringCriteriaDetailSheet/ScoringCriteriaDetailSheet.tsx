import { colors } from '@foundation';
import { View } from 'react-native';
import styles from './styles';
import { StyledText } from '@components';
import FastImage, { Source } from '@d11/react-native-fast-image';
import { Props } from './types';
import { ScoreCheckListProps, ScoringCriteriaType } from '../../types';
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

const checkList: ScoreCheckListProps[] = [
  {
    color: colors.semantics.aquaGreen,
    score: '5/10',
    infoText: 'complete profiles get more likes than usual',
  },
  {
    color: colors.semantics.aquaGreen,
    score: '6/10',
    infoText: 'Clear face photos = 10x higher matches. Upload now!',
  },
  {
    color: colors.semantics.cinnamonRed,
    score: '-10',
    infoText: `You're 20 but you’re looking for 29+?Set age near 20 for safer matches.`,
  },
];

const renderItem = ({ item }: { item: ScoreCheckListProps }) => {
  return (
    <ScoreCheckListTile
      color={item.color}
      infoText={item.infoText}
      score={item.score}
    />
  );
};

const ScoringCriteriaDetailSheet = ({ type, typeData }: Props) => {
  const getItems = (): {
    title: string;
    icon: Source;
    description: string;
  }[] => {
    const result: { title: string; icon: Source; description: string }[] = [];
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
          result.push({
            title: 'Update profile',
            icon: require('@assets/images/behaviour-score/edit.webp'),
            description: profleCompletionDescription
              ? '+' + String(profleCompletionDescription)
              : '+',
          });
          result.push({
            title: 'Upload your photos',
            icon: require('@assets/images/behaviour-score/user.webp'),
            description: facePhotoUploadDescription
              ? '+' + String(facePhotoUploadDescription)
              : '',
          });
          result.push({
            title: 'Adjust match age range',
            icon: require('@assets/images/behaviour-score/matches.webp'),
            description: matchAgeRangeDescription
              ? '+' + String(matchAgeRangeDescription)
              : '',
          });
        }
        break;
      case ScoringCriteriaType.MemeSwipes:
        {
          const normalMemeSwipeDescription =
            (typeData as MemeSwipeSection)?.normalMemeSwipe?.improvable || 0;
          result.push({
            title: 'Swipe a few memes now',
            icon: require('@assets/images/behaviour-score/swipe.webp'),
            description: normalMemeSwipeDescription
              ? '+' + String(normalMemeSwipeDescription)
              : '',
          });
        }
        break;
      case ScoringCriteriaType.TrustSafety:
        {
          const profileVerificationSuccessDescription =
            (typeData as TrustSafetySection)?.profileVerificationSuccess
              ?.improvable || 0;
          result.push({
            title: 'Verify your profile',
            icon: require('@assets/images/behaviour-score/verification.webp'),
            description: profileVerificationSuccessDescription
              ? '+' + String(profileVerificationSuccessDescription)
              : '',
          });
        }
        break;
    }
    return result;
  };
  // const getCheckList = (): {
  //   color: string;
  //   score: string;
  //   infoText: string;
  // }[] => {
  //   const result: ScoreCheckListProps[] = [];
  //   switch (type) {
  //     case ScoringCriteriaType.ProfileQuality:
  //       const profileCompletionImprovable =
  //         (typeData as ProfileQualitySection)?.profileCompletion?.improvable ||
  //         0;
  //       const profileCompletioncurrentScore =
  //         (typeData as ProfileQualitySection)?.profileCompletion
  //           ?.currentScore || 0;
  //       const facePhotoUploadImprovable =
  //         (typeData as ProfileQualitySection)?.facePhotoUpload?.improvable || 0;
  //       const facePhotoUploadcurrentScore =
  //         (typeData as ProfileQualitySection)?.facePhotoUpload?.currentScore ||
  //         0;
  //       const matchAgeRangeImprovable =
  //         (typeData as ProfileQualitySection)?.matchAgeRange?.improvable || 0;
  //       const matchAgeRangecurrentScore =
  //         (typeData as ProfileQualitySection)?.matchAgeRange?.currentScore || 0;
  //       result.push({
  //         color: colors.semantics.aquaGreen,
  //         score: String(profileCompletionImprovable),
  //         infoText: 'complete profiles get more likes than usual',
  //       });
  //       break;
  //     case ScoringCriteriaType.MemeSwipes:
  //       const normalMemeSwipeImprovable =
  //         (typeData as MemeSwipeSection)?.normalMemeSwipe?.improvable || 0;
  //       const normalMemeSwipecurrentScore =
  //         (typeData as MemeSwipeSection)?.normalMemeSwipe?.currentScore || 0;
  //       const unidirectionalMemeSwipeImprovable =
  //         (typeData as MemeSwipeSection)?.unidirectionalMemeSwipe?.improvable ||
  //         0;
  //       const unidirectionalMemeSwipecurrentScore =
  //         (typeData as MemeSwipeSection)?.unidirectionalMemeSwipe
  //           ?.currentScore || 0;
  //       const rageMemeSwipeImprovable =
  //         (typeData as MemeSwipeSection)?.rageMemeSwipe?.improvable || 0;
  //       const rageMemeSwipecurrentScore =
  //         (typeData as MemeSwipeSection)?.rageMemeSwipe?.currentScore || 0;
  //       result.push({
  //         color: colors.semantics.aquaGreen,
  //         score: String(normalMemeSwipeImprovable),
  //         infoText: 'Swipe a few memes now',
  //       });
  //       break;
  //     case ScoringCriteriaType.TrustSafety:
  //       break;
  //   }
  //   return result;
  // };
  return (
    <View style={styles.wrapper}>
      <View style={styles.header}>
        <GradientBorderCircle score="64%" />
        <View style={styles.headerInside}>
          <StyledText variant="h3">{type}</StyledText>
          <StatusChip status={'Good'} />
        </View>
      </View>
      <InstructionWidget heading={'Boost your score now'} items={getItems()} />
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
          data={checkList}
          renderItem={renderItem}
          scrollEnabled={false}
          showsVerticalScrollIndicator={false}
        />
      </View>
    </View>
  );
};

export default ScoringCriteriaDetailSheet;
