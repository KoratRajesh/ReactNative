import { Props } from './types';
import { Pressable, View } from 'react-native';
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
  StyledText,
  TopNavIconButton,
} from '@components';
import styles from './styles';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, dimensions } from '@foundation';
import { FlatList, ScrollView } from 'react-native-gesture-handler';
import { ScoreCheckListProps } from '../../types';
import {
  DosDontsBottomSheet,
  GradientProgressRing,
  ScoreCheckListTile,
} from '../../components';
import FastImage, { Source } from '@d11/react-native-fast-image';
import { useCallback, useRef, useState } from 'react';
import InstructionWidget from '../../components/InstructionWidget';
import { LinearGradient } from 'expo-linear-gradient';
import { useBehaviourScore } from '@hooks';
import { RecentImpacts, RecentImpactsResponse } from '@api/v2/users/behaviourScore/types';

//TODO: max 3 show if user want to check all then click see all
const list: ScoreCheckListProps[] = [
  {
    color: colors.semantics.cinnamonRed,
    score: '-10',
    infoText:
      'Swipe 10+ memes daily to help us learn your vibe for better matches',
  },
  {
    color: colors.semantics.aquaGreen,
    score: '5/10',
    infoText: 'Complete your profile to get more likes than usual',
  },
  {
    color: colors.semantics.aquaGreen,
    score: '6/10',
    infoText: 'Clear face photos = 10x higher matches. Upload now!',
  },
];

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

  const onPressSeeAll = (recentImpacts:ScoreCheckListProps[]) => {
    navigation.navigate('RecentScoreImpact',{recentImpacts});
  };

  const renderItem = ({ item }: { item: ScoreCheckListProps }) => {
    return (
      <ScoreCheckListTile
        color={item.color}
        infoText={item.infoText}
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
  }[] => {
    const result: { title: string; icon: Source; description: string }[] = [];
    const profleCompletionDescription =
      behaviourScoreData?.sectionWiseScores?.profileQuality?.profileCompletion
        ?.improvable || 0;
    const facePhotoUploadDescription =
      behaviourScoreData?.sectionWiseScores?.profileQuality?.facePhotoUpload
        ?.improvable || 0;
    const matchAgeRangeDescription =
      behaviourScoreData?.sectionWiseScores?.profileQuality?.matchAgeRange
        ?.improvable || 0;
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
    const normalMemeSwipeDescription =
      behaviourScoreData?.sectionWiseScores?.memeSwipe?.normalMemeSwipe
        ?.improvable || 0;
    result.push({
      title: 'Swipe a few memes now',
      icon: require('@assets/images/behaviour-score/swipe.webp'),
      description: normalMemeSwipeDescription
        ? '+' + String(normalMemeSwipeDescription)
        : '',
    });
    const profileVerificationSuccessDescription =
      behaviourScoreData?.sectionWiseScores?.trustSafety
        ?.profileVerificationSuccess?.improvable || 0;
    result.push({
      title: 'Verify your profile',
      icon: require('@assets/images/behaviour-score/verification.webp'),
      description: profileVerificationSuccessDescription
        ? '+' + String(profileVerificationSuccessDescription)
        : '',
    });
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
  const getInfotext = useCallback((type:RecentImpacts,checklistState:string)=>{
    switch(type){
      case RecentImpacts.PROFILE_COMPLETION:
        return "Complete your profile to get more likes than usual"
      case RecentImpacts.PROFILE_VERIFICATION:
        if(checklistState==="GOOD"){
          return "Verification completed ✅ Your profile now builds more trust."
        }
        return "Verify your profile now. Build trust & stand out from the rest "
      case RecentImpacts.FAILED_VERIFICATION_ATTEMPTS:
        return "Too many failed attempts. Try verifying with a clearer photo."
      case RecentImpacts.PROFILE_REPORTS:
        return "<3> people reported you. Improve your behavior or you will get banned"
      case RecentImpacts.NSFW_MESSAGE:
        return "⚠️ Warning: Inappropriate message detected. Improve your behavior or you will get banned"
      case RecentImpacts.ABNORMAL_AGE_RANGE:
        if(checklistState==="GOOD"){
          return "Great job swiping memes today. We are learning your humor & trends."
        }
        return "Swipe 10+ memes daily to help us learn your vibe for better matches"
      case RecentImpacts.RAGE_MEME_SWIPE:
        const yourAge = "20"
        const lookingForAge = "40"
        //one more - You’re looking for 20-40? Age range is too wide for quality matching
        return "You're"+yourAge+"  but you’re looking for "+lookingForAge+"+?Set age near 20 for safer matches." 
      case RecentImpacts.UNIDIRECTIONAL_MEME_SWIPE:
        if(checklistState==="GOOD"){
          return "We have 3 meme swipes Lol ➡️, Meh ⬅️, Relate ⬆️  try all! Show us your taste";
        }
        return "Only <right> swipe detected. Did you know there are 3 swipe gestures Lol ➡️, Meh ⬅️, Relate ⬆️"
      case RecentImpacts.NORMAL_MEME_SWIPE:
        if(checklistState==="GOOD"){
          return "Great job swiping memes today. We are learning your humor & trends."
        }
        return "Swipe 10+ memes daily to help us learn your vibe for better matches"
      default:
        return ""
    }
  },[])
const getRecentImpacts = useCallback((recentImpacts:RecentImpactsResponse[])=> {
  if(recentImpacts.length === 0) return []
  const result: ScoreCheckListProps[] = recentImpacts.map((recentImpact:RecentImpactsResponse)=>{
    //const score = recentImpact.score; we don't need this
    const type = recentImpact.event;
    const checklistScore = recentImpact.checklistScore; //TODO we might need to show this in the future
    const checklistState = recentImpact.checklistState;
    const infoText = getInfotext(type,checklistState);
    return {
      score: checklistScore || "",
      infoText,
      color: checklistState === "GOOD" ? colors.semantics.aquaGreen : colors.semantics.cinnamonRed,
    }

  })
  return result
},[])
console.log(">>getRecentImpacts",getRecentImpacts(behaviourScoreData?.recentImpacts|| []))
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
                <StyledText style={styles.headerInfoTitle} variant="h3">
                  {getFlagMessage(behaviourScoreData?.userBehaviourScore || 0)}
                </StyledText>
                <StyledText variant="b2-m">
                  Lower score will affect your matches
                </StyledText>
              </View>
            </View>
            <View style={styles.chipSelection}>{renderTags}</View>
          </View>
          <View style={{ paddingHorizontal: dimensions[5], flex: 1 }}>
            <InstructionWidget
              heading={'Boost your score now'}
              items={getItems()}
            />
          </View>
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
              data={getRecentImpacts(behaviourScoreData?.recentImpactsResponse || [])?.slice(0,3)}
              renderItem={renderItem}
              showsVerticalScrollIndicator={false}
            />
            <Pressable style={styles.seeAllButtonWrap} onPress={()=>onPressSeeAll(getRecentImpacts(behaviourScoreData?.recentImpactsResponse || []))}>
              <StyledText style={styles.seeAllText} variant="b2-m">
                See all
              </StyledText>
              <ForwardIcon color={colors.primary.yaleBlue} size={12} />
            </Pressable>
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
