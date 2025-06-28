import { Props } from './types';
import { TouchableOpacity, View } from 'react-native';
import {
  BackWithShaftIcon,
  BottomSheet,
  BottomSheetRef,
  Chip,
  DisableIcon,
  ForwardIcon,
  OutlinedText,
  RightIcon,
  ScreenFrame,
  Show,
  StyledText,
  TopNavIconButton,
} from '@components';
import styles from './styles';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, dimensions } from '@foundation';
import { FlatList, ScrollView } from 'react-native-gesture-handler';
import { BoostScorActionType, ScoreCheckListProps } from '../../types';
import {
  DosDontsBottomSheet,
  GradientProgressRing,
  ScoreCheckListTile,
} from '../../components';
import FastImage, { Source } from '@d11/react-native-fast-image';
import { useCallback, useRef, useState } from 'react';
import InstructionWidget from '../../components/InstructionWidget';
import { LinearGradient } from 'expo-linear-gradient';
import { useBehaviourScore, useUserDetailsQuery } from '@hooks';
import { RecentImpactsResponse } from '@api/v2/users/behaviourScore/types';
import { getInfotext } from '@navigation/helpers/BehaviorScore';
import { getAge } from '@utils';

const ScoreDetailScreen = ({ navigation }: Props) => {
  const { top } = useSafeAreaInsets();
  const { data: behaviourScoreData } = useBehaviourScore();
  const wrapperStyle = {
    paddingTop: Math.max(top, dimensions[12]),
  };
  const dosDontsBottomSheetRef = useRef<BottomSheetRef>(null);
  const [showDos, setShowDos] = useState(true);

  const navigateToPrevScreen = () => {
    if (navigation.canGoBack()) navigation.goBack();
  };
  const getFlagMessage = useCallback((progress: number) => {
    if (progress < 50) {
      return 'Red flag alert: fix it';
    } else if (progress >= 50 && progress <= 69) {
      return 'Giving red flag vibes';
    } else if (progress >= 70 && progress <= 84) {
      return 'You’re almost a green flag';
    } else if (progress >= 85 && progress <= 100) {
      return 'You’re a green forest';
    } else {
      return '❓ Invalid progress value';
    }
  }, []);

  const renderItem = ({ item }: { item: ScoreCheckListProps }) => {
    return (
      <ScoreCheckListTile
        color={item.color}
        infoText={item.infoText}
        infoTextArray={item.infoTextArray}
        score={item.score}
        varient="white"
      />
    );
  };

  const openDosDontSheet = (isDos: boolean) => {
    setShowDos(isDos);
    dosDontsBottomSheetRef.current?.present();
  };

  const getItems = useCallback((): {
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
    const profleCompletionDescription =
      behaviourScoreData?.sectionWiseScores?.profileQuality?.profileCompletion
        ?.improvable || 0;
    const facePhotoUploadDescription =
      behaviourScoreData?.sectionWiseScores?.profileQuality?.facePhotoUpload
        ?.improvable || 0;
    const matchAgeRangeDescription =
      behaviourScoreData?.sectionWiseScores?.profileQuality?.matchAgeRange
        ?.improvable || 0;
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
    const normalMemeSwipeDescription =
      behaviourScoreData?.sectionWiseScores?.memeSwipe?.normalMemeSwipe
        ?.improvable || 0;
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
    const profileVerificationSuccessDescription =
      behaviourScoreData?.sectionWiseScores?.trustSafety
        ?.profileVerificationSuccess?.improvable || 0;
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
    return result;
  }, [behaviourScoreData]);
  const options = ['Do’s', 'Dont’s'];
  const renderTags = options.map((value, index) => {
    const iconColor =
      index === 0 ? colors.semantics.aquaGreen : colors.semantics.cinnamonRed;
    const icon =
      index === 0 ? (
        <RightIcon color={iconColor} size={16} />
      ) : (
        <DisableIcon color={iconColor} size={16} />
      );
    return (
      <View key={value}>
        <Chip
          colorScheme="green"
          icon={icon}
          iconColor={iconColor}
          iconPosition="left"
          isSelected={false}
          label={value}
          onPress={() => openDosDontSheet(index === 0)}
        />
      </View>
    );
  });

  const { data: userData } = useUserDetailsQuery();
  const { data } = useUserDetailsQuery({
    select: (data) => ({
      matchWithMaxAge: data.matchWithMaxAge,
      matchWithMinAge: data.matchWithMinAge,
    }),
  });
  const getRecentImpacts = useCallback(
    (recentImpacts: RecentImpactsResponse[]) => {
      const age = (userData ? getAge(userData?.dob) : 0) ?? 0;
      if (recentImpacts.length === 0) return [];
      const result: ScoreCheckListProps[] = recentImpacts.map(
        (recentImpact: RecentImpactsResponse) => {
          //const score = recentImpact.score; we don't need this
          const type = recentImpact.event;
          const checklistScore = recentImpact.checklistScore; //TODO we might need to show this in the future
          const checklistState = recentImpact.checklistState;
          const infoText = getInfotext(
            type,
            checklistState,
            age,
            data?.matchWithMinAge || 0,
            data?.matchWithMaxAge || 0,
            behaviourScoreData?.sectionWiseScores
          );
          const res: ScoreCheckListProps = {
            score: checklistScore || '',
            infoText: '',
            color:
              checklistState === 'GOOD'
                ? colors.semantics.aquaGreen
                : colors.semantics.cinnamonRed,
          };
          if (Array.isArray(infoText)) {
            res.infoTextArray = infoText;
          } else {
            res.infoText = infoText;
          }
          return res;
        }
      );
      return result;
    },
    [data?.matchWithMaxAge, data?.matchWithMinAge, userData]
  );
  const list = getRecentImpacts(behaviourScoreData?.recentImpacts || []);

  const onTapActionFromBoost = () => {};

  const onPressSeeAll = () => {
    navigation.navigate('RecentScoreImpact', {
      list: list,
    });
  };

  const boosList = getItems();

  return (
    <ScreenFrame>
      <View style={styles.wrapper}>
        <View style={[styles.header, wrapperStyle]}>
          <TopNavIconButton
            icon={
              <BackWithShaftIcon
                color={colors.primary.yaleBlue}
                size={dimensions[5]}
              />
            }
            onPress={navigateToPrevScreen}
          />
          <OutlinedText variant="h2-pro">Score detail</OutlinedText>
        </View>
        <ScrollView
          contentContainerStyle={styles.contentContainerStyle}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.headerInfoWrap}>
            <View style={styles.headerInfoInside}>
              <ProgressView
                progress={behaviourScoreData?.userBehaviourScore || 0}
              />
              <View>
                <StyledText
                  variant="h3"
                  style={{
                    color:
                      (behaviourScoreData?.userBehaviourScore ?? 0) < 70
                        ? colors.semantics.cinnamonRed
                        : colors.semantics.typoGreen,
                  }}
                >
                  {getFlagMessage(behaviourScoreData?.userBehaviourScore || 0)}
                </StyledText>
                <StyledText variant="b2-m">
                  Lower score will affect your matches
                </StyledText>
              </View>
            </View>
            <View style={styles.chipSelection}>{renderTags}</View>
          </View>
          <Show when={boosList.length > 0}>
            <View style={{ paddingHorizontal: dimensions[5], flex: 1 }}>
              <InstructionWidget
                heading={'Boost your score now'}
                items={getItems()}
                onTapAction={onTapActionFromBoost}
              />
            </View>
          </Show>
          <View style={styles.recentImpactWrap}>
            <View style={styles.recentImpact}>
              <FastImage
                source={require('@images/behaviour-score/recent-score.webp')}
                style={styles.recentIcon}
              />
              <StyledText variant="h4">Recent score impact</StyledText>
            </View>
            <FlatList
              contentContainerStyle={styles.listWrapper}
              data={list.slice(0, 3)}
              renderItem={renderItem}
              showsVerticalScrollIndicator={false}
            />
            <Show
              when={
                getRecentImpacts(behaviourScoreData?.recentImpacts || [])
                  .length > 3
              }
            >
              <TouchableOpacity
                style={styles.seeAllButtonWrap}
                onPress={onPressSeeAll}
              >
                <StyledText style={styles.seeAllText} variant="b2-m">
                  See all
                </StyledText>
                <ForwardIcon color={colors.primary.yaleBlue} size={12} />
              </TouchableOpacity>
            </Show>
          </View>
        </ScrollView>
      </View>
      <BottomSheet ref={dosDontsBottomSheetRef}>
        <DosDontsBottomSheet showDos={showDos} />
      </BottomSheet>
    </ScreenFrame>
  );
};

const ProgressView = ({ progress }: { progress: number }) => {
  return (
    <View style={styles.progressWrapper}>
      <LinearGradient
        colors={['#0D3B5C', '#0E5E91']}
        style={styles.progressBg}
      />
      <GradientProgressRing
        color={colors.greenShades.gShadesGreen_1}
        completePercent={progress}
      />
      <View style={styles.progressText}>
        <OutlinedText variant="h1-pro">{progress}</OutlinedText>
      </View>
    </View>
  );
};

export default ScoreDetailScreen;
