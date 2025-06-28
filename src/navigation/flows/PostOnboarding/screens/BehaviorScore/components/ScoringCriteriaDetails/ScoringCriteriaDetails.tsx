import { Pressable, View } from 'react-native';
import styles from './styles';
import {
  BottomSheet,
  BottomSheetRef,
  DashedLine,
  Show,
  StyledText,
} from '@components';
import FastImage from '@d11/react-native-fast-image';
import { colors } from '@foundation';
import { useBehaviourScore, useUserDetailsQuery } from '@hooks';
import { ProgressRing } from '../../../UserProfile/screens/UserProfileOverview/components';
import { FlatList } from 'react-native-gesture-handler';
import ScoringCriteriaDetailSheet from '../ScoringCriteriaDetailSheet';
import { useEffect, useRef, useState } from 'react';
import {
  BehaviorScoreStatus,
  MemeSwipeSection,
  ProfileQualitySection,
  TrustSafetySection,
} from '@api/v2/users/behaviourScore/types';
import { ScoringCriteriaType } from '../../types';
import StatusChip from '../StatusChip';
import { AnalyticsManager, EventEnum } from '@managers';

const womenPositive = '@images/behaviour-score/men-trust-positive.webp';
const womenNegative = '@images/behaviour-score/men-trust-negative.webp';
const menPositive = '@images/behaviour-score/women-trust-positive.webp';
const menNegative = '@images/behaviour-score/women-trust-negative.webp';

const menMemeSwipesGood =
  'Great! Keep swiping regularly. It help us learn your vibe.';
const menMemeSwipesLow =
  'Swipe 10+ memes daily to help us learn your vibe for more matches';
const menProfileQualityGood = 'Your profile quality is top notch. Well done!';
const menProfileQualityLow =
  'Complete your profile to get more likes than usual';
const menTrustSafetyGood = 'Be genuine. Stay away from inappropriate behavior';
const menTrustSafetyLow =
  'Inappropriate behavior detected. This might get you banned.';

const womenMemeSwipesGood =
  'Great! Keep swiping regularly. It help us learn your vibe.';
const womenMemeSwipesLow =
  'Swipe 10+ memes daily to help us learn your vibe for better matches';
const womenProfileQualityGood = 'Your profile quality is top notch. Well done!';
const womenProfileQualityLow =
  'Complete your profile to get better quality match';
const womenTrustSafetyGood =
  'Be genuine. Stay away from inappropriate behavior';
const womenTrustSafetyLow =
  'Inappropriate behavior detected. This might get you banned.';

const insightsData = [
  {
    id: 1,
    title: ScoringCriteriaType.ProfileQuality,
    status: 'Low',
    descriptionGood: '',
    descriptionLow: '',
    negativeImage: '',
    positiveImage: '',
  },
  {
    id: 2,
    title: ScoringCriteriaType.MemeSwipes,
    status: 'Good',
    descriptionGood: '',
    descriptionLow: '',
    negativeImage: require('@images/behaviour-score/meme-negative.webp'),
    positiveImage: require('@images/behaviour-score/meme-positive.webp'),
  },
  {
    id: 3,
    title: ScoringCriteriaType.TrustSafety,
    status: 'Good',
    descriptionGood: '',
    descriptionLow: '',
    negativeImage: require(menNegative),
    positiveImage: require(menPositive),
  },
];

const ScoringCriteriaDetails = ({ onTapScore }: { onTapScore: () => void }) => {
  const [insightsDataState, setInsightsDataState] =
    useState<typeof insightsData>(insightsData);
  const scoringCriteriaDetailSheetRef = useRef<BottomSheetRef>(null);
  const { data: behaviourScoreData, isLoading: isBehaviourScoreLoading } =
    useBehaviourScore();
  const { data: userData } = useUserDetailsQuery();

  const [type, setType] = useState<ScoringCriteriaType>(
    ScoringCriteriaType.ProfileQuality
  );

  const onPressTile = (criteriaType: ScoringCriteriaType) => {
    setType(criteriaType);
    AnalyticsManager.logEvent({
      eventType: EventEnum.BehaviourScore,
      eventName: criteriaType,
    });
    scoringCriteriaDetailSheetRef.current?.present();
  };
  const getType = (
    type: ScoringCriteriaType
  ):
    | ProfileQualitySection
    | MemeSwipeSection
    | TrustSafetySection
    | undefined => {
    switch (type) {
      case ScoringCriteriaType.ProfileQuality:
        return behaviourScoreData?.sectionWiseScores?.profileQuality;
      case ScoringCriteriaType.MemeSwipes:
        return behaviourScoreData?.sectionWiseScores?.memeSwipe;
      case ScoringCriteriaType.TrustSafety:
        return behaviourScoreData?.sectionWiseScores?.trustSafety;
    }
  };

  useEffect(() => {
    console.log(userData?.gender);
    insightsData[0].descriptionGood =
      userData?.gender === 'Male'
        ? menProfileQualityGood
        : womenProfileQualityGood;
    insightsData[0].descriptionLow =
      userData?.gender === 'Male'
        ? menProfileQualityLow
        : womenProfileQualityLow;
    insightsData[0].status =
      behaviourScoreData?.sectionWiseScores?.profileQuality?.status ===
      BehaviorScoreStatus.GOOD
        ? 'Good'
        : 'Low';
    insightsData[1].status =
      behaviourScoreData?.sectionWiseScores?.memeSwipe?.status ===
      BehaviorScoreStatus.GOOD
        ? 'Good'
        : 'Low';
    insightsData[1].descriptionGood =
      userData?.gender === 'Male' ? menMemeSwipesGood : womenMemeSwipesGood;
    insightsData[1].descriptionLow =
      userData?.gender === 'Male' ? menMemeSwipesLow : womenMemeSwipesLow;
    insightsData[2].status =
      behaviourScoreData?.sectionWiseScores?.trustSafety?.status ===
      BehaviorScoreStatus.GOOD
        ? 'Good'
        : 'Low';
    insightsData[2].descriptionGood =
      userData?.gender === 'Male' ? menTrustSafetyGood : womenTrustSafetyGood;
    insightsData[2].descriptionLow =
      userData?.gender === 'Male' ? menTrustSafetyLow : womenTrustSafetyLow;
    insightsData[2].positiveImage =
      userData?.gender === 'Male'
        ? require(menPositive)
        : require(womenPositive);
    insightsData[2].negativeImage =
      userData?.gender === 'Male'
        ? require(menNegative)
        : require(womenNegative);
    setInsightsDataState([...insightsData]);
  }, [
    behaviourScoreData?.sectionWiseScores?.memeSwipe?.status,
    behaviourScoreData?.sectionWiseScores?.profileQuality?.status,
    behaviourScoreData?.sectionWiseScores?.trustSafety?.status,
    isBehaviourScoreLoading,
    userData?.gender,
  ]);

  const onTapScoreDetails = () => {
    scoringCriteriaDetailSheetRef.current?.dismiss();
    onTapScore();
  };

  return (
    <>
      <View style={styles.wrapper}>
        <View style={styles.insideWrap}>
          <FastImage
            source={require('@images/behaviour-score/meter.webp')}
            style={styles.meterIcon}
          />
          <StyledText variant="h3">Scoring criteria</StyledText>
        </View>
        <FlatList
          data={insightsDataState}
          keyExtractor={(item) => item.id.toString()}
          renderItem={({ item, index }) => (
            <InsightCard
              index={index}
              item={item}
              onPress={() => onPressTile(item.title)}
            />
          )}
        />
      </View>
      <BottomSheet ref={scoringCriteriaDetailSheetRef}>
        <ScoringCriteriaDetailSheet
          type={type}
          typeData={getType(type)}
          onClose={() => scoringCriteriaDetailSheetRef.current?.dismiss()}
          onTapScore={onTapScoreDetails}
        />
      </BottomSheet>
    </>
  );
};

const InsightCard = ({
  item,
  index,
  onPress,
}: {
  item: typeof insightsData[0];
  index: number;
  onPress: () => void;
}) => {
  const isLast = index === insightsData.length - 1;
  const isGood = item.status === 'Good';
  const number = index + 1;
  const wrapStyle =
    index === 0 ? { paddingTop: 12 } : isLast ? { height: 16 } : {};

  return (
    <View style={styles.infoCardWrapper}>
      <View style={[styles.leftLineView, wrapStyle]}>
        <DashedLine
          axis="vertical"
          dashColor={colors.divider.dividerBlueDiv}
          dashGap={4}
          dashLength={6}
          style={{ flex: 1 }}
          dashStyle={{
            borderRadius: 1.2,
          }}
        />
        <View style={styles.tileNumber}>
          <StyledText style={styles.tileNumberText} variant="c1-m">
            {number}
          </StyledText>
        </View>
      </View>
      <Pressable
        style={[styles.cardInfoWrapper, { paddingBottom: isLast ? 0 : 24 }]}
        onPress={onPress}
      >
        <View style={styles.infoCard}>
          <View style={styles.cardContent}>
            <View style={styles.cardLeft}>
              <View style={styles.cardTitleWrap}>
                <StyledText style={styles.cardTitle} variant="h4">
                  {item.title}
                </StyledText>
                <StatusChip status={item.status} />
              </View>
              <StyledText style={styles.cardDescription} variant="b2-m">
                {isGood ? item.descriptionGood : item.descriptionLow}
              </StyledText>
            </View>
            <View style={styles.cardRight}>
              <Show
                when={item.title === 'Profile Quality'}
                fallback={
                  <FastImage
                    source={isGood ? item.positiveImage : item.negativeImage}
                    style={styles.cardImage}
                  />
                }
              >
                <View style={styles.progressWrapper}>
                  <Avatar />
                  <FastImage
                    resizeMode="contain"
                    source={require('@images/behaviour-score/name-shimmer.webp')}
                    style={styles.nameShimmer}
                  />
                </View>
              </Show>
            </View>
          </View>
        </View>
      </Pressable>
    </View>
  );
};

const Avatar = () => {
  const { data: percentComplete = 10 } = useUserDetailsQuery({
    select: (data) => data.profileCompletionPercentage,
  });
  const { data } = useUserDetailsQuery();

  return (
    <View style={styles.imageTile}>
      <ProgressRing
        completePercent={percentComplete}
        style={styles.percentRing}
      />
      <FastImage
        style={styles.image}
        source={{
          uri:
            (data && data.userMedia.length > 0
              ? data.userMedia[0].photoUrl
              : '') ?? '',
        }}
      />
      <View style={styles.tagWrapper}>
        <StyledText style={styles.progressText} variant="c2-m">
          {`${percentComplete}%`}
        </StyledText>
      </View>
    </View>
  );
};

export default ScoringCriteriaDetails;
