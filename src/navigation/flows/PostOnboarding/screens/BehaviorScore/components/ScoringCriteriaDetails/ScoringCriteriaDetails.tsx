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
import { colors, dimensions } from '@foundation';
import { useBehaviourScore, useUserDetailsQuery } from '@hooks';
import { ProgressRing } from '../../../UserProfile/screens/UserProfileOverview/components';
import { FlatList } from 'react-native-gesture-handler';
import ScoringCriteriaDetailSheet from '../ScoringCriteriaDetailSheet';
import { useEffect, useRef, useState } from 'react';
import { BehaviorScoreStatus, MemeSwipeSection, ProfileQualitySection, TrustSafetySection } from '@api/v2/users/behaviourScore/types';
import { ScoringCriteriaType } from '../../types';

const insightsData = [
  {
    id: 1,
    title: ScoringCriteriaType.ProfileQuality,
    status: 'Low',
    description:
      'Verified and complete profiles and get more likes than usual ',
    negativeImage: require('@images/behaviour-score/meme-negative.webp'),
    positiveImage: require('@images/behaviour-score/meme-positive.webp'),
  },
  {
    id: 2,
    title: ScoringCriteriaType.MemeSwipes,
    status: 'Good',
    description:
      'Swipe memes regularly, it helps us know your vibe and show better profiles',
    negativeImage: require('@images/behaviour-score/meme-negative.webp'),
    positiveImage: require('@images/behaviour-score/meme-positive.webp'),
  },
  {
    id: 3,
    title: ScoringCriteriaType.TrustSafety,
    status: 'Good',
    description:
      'Avoid behavior that could make others feel unsafe or uncomfortable.',
    negativeImage: require('@images/behaviour-score/women-trust-negative.webp'),
    positiveImage: require('@images/behaviour-score/women-trust-positive.webp'),
  },
];

const ScoringCriteriaDetails = () => {
  const [insightsDataState, setInsightsDataState] = useState<typeof insightsData>(insightsData);
  const scoringCriteriaDetailSheetRef = useRef<BottomSheetRef>(null);
  const { data: behaviourScoreData, isLoading: isBehaviourScoreLoading } = useBehaviourScore();

  const [type, setType] = useState<ScoringCriteriaType>(
    ScoringCriteriaType.ProfileQuality
  );

  const onPressTile = (riteriaType: ScoringCriteriaType) => {
    setType(riteriaType);
    console.log('==>Behaviour score: ' + riteriaType);
    // AnalyticsManager.logEvent({
    //   eventType: EventEnum.MyProfileScreen,
    //   eventName: riteriaType,
    // });
    scoringCriteriaDetailSheetRef.current?.present();
  };
  const getType = (type:ScoringCriteriaType):ProfileQualitySection | MemeSwipeSection | TrustSafetySection | undefined=> {
    switch(type){
      case ScoringCriteriaType.ProfileQuality:
        return behaviourScoreData?.sectionWiseScores?.profileQuality
      case ScoringCriteriaType.MemeSwipes:
        return behaviourScoreData?.sectionWiseScores?.memeSwipe
      case ScoringCriteriaType.TrustSafety:
        return behaviourScoreData?.sectionWiseScores?.trustSafety
    }
  }
useEffect(()=>{
  insightsData[0].status=behaviourScoreData?.sectionWiseScores?.profileQuality?.status===BehaviorScoreStatus.GOOD?"Good":"Low"
  insightsData[1].status=behaviourScoreData?.sectionWiseScores?.memeSwipe?.status===BehaviorScoreStatus.GOOD?"Good":"Low"
  insightsData[2].status=behaviourScoreData?.sectionWiseScores?.trustSafety?.status===BehaviorScoreStatus.GOOD?"Good":"Low"
  setInsightsDataState([...insightsData])
},[isBehaviourScoreLoading])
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
        <ScoringCriteriaDetailSheet type={type} typeData={getType(type)}/>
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
                {item.description}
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

const StatusChip = ({ status }: { status: string }) => {
  const isGood = status === 'Good';
  return (
    <View
      style={[
        styles.statusPill,
        {
          backgroundColor: isGood
            ? colors.semantics.aquaGreenGreen_2
            : colors.semantics.cinnamonRedRed_2,
          borderColor: isGood
            ? colors.semantics.aquaGreenGreen_1
            : colors.semantics.cinnamonRedRed_1,
        },
        {paddingVertical: dimensions["px"],paddingHorizontal: dimensions[1]},  
      ]}
    >
      <StyledText
        style={{
          color: isGood ? colors.semantics.typoGreen : colors.semantics.typoRed,
        }}
      >
        {status}
      </StyledText>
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
