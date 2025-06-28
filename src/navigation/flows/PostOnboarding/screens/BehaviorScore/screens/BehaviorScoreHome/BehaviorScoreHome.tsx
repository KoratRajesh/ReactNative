import { LinearGradient } from 'expo-linear-gradient';
import { Props } from './types';
import {
  Animated,
  LayoutChangeEvent,
  NativeScrollEvent,
  NativeSyntheticEvent,
  Pressable,
  View,
} from 'react-native';
import {
  ArrowIcon,
  BackWithShaftIcon,
  BottomSheet,
  BottomSheetRef,
  FaqIcon,
  OutlinedText,
  ScreenFrame,
  StyledText,
  TopNavIconButton,
} from '@components';
import styles from './styles';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, dimensions } from '@foundation';
import { ScrollView } from 'react-native-gesture-handler';
import { useCallback, useRef, useState } from 'react';
import { GradientBorderCircle } from '../../../UserProfile/screens/UserProfileOverview/components';
import {
  DosDontsBottomSheet,
  ExplainedBehaviourScoreSheet,
  GradientProgressRing,
  ScoringCriteriaDetails,
} from '../../components';
import FastImage from '@d11/react-native-fast-image';
import { useBehaviourScore, useUserDetailsQuery } from '@hooks';
import LottieView from 'lottie-react-native';
import { RecentImpactsResponse } from '@api/v2/users/behaviourScore/types';
import { getInfotext } from '@navigation/helpers/BehaviorScore';
import { getAge } from '@utils';
import { getInfoTextArray } from '../../components/ScoreCheckListTile/ScoreCheckListTile';

const ForWomenText = 'Higher score = Higher chance\nto get quality matches';
const ForMenText = 'Higher score = Higher chance\nto get more matches';
const AnimatedLottie = Animated.createAnimatedComponent(LottieView);

const BehaviorScoreHome = ({ navigation }: Props) => {
  const explainedBSSheetRef = useRef<BottomSheetRef>(null);
  const dosDontsBottomSheetRef = useRef<BottomSheetRef>(null);

  const { data: userData } = useUserDetailsQuery({
    select: (data) => ({
      gender: data.gender,
    }),
  });

  const { data: behaviourScoreData } = useBehaviourScore();
  const { top } = useSafeAreaInsets();
  const wrapperStyle = {
    paddingTop: Math.max(top, dimensions[12]),
  };
  const scrollWrapperStyle = {
    flex: 1,
    marginTop: Math.max(top, dimensions[12]),
  };

  const navigateToPrevScreen = () => {
    if (navigation.canGoBack()) navigation.goBack();
  };

  const [showDos, setShowDos] = useState(true);

  const onTapGreenFlag = () => {
    console.log('Behaviour score: hand {section: DO}');
    // AnalyticsManager.logEvent({
    //   eventType: EventEnum.BehaviourScore,
    //   eventName: 'Behaviour score',
    //   properties: {
    //     section: 'DO',
    //   },
    // });
    // Behaviour score: hand {section: DO , Don’t}
    setShowDos(true);
    dosDontsBottomSheetRef.current?.present();
  };
  const onTapRedFlag = () => {
    console.log('Behaviour score: hand {section: Don’t}');
    // AnalyticsManager.logEvent({
    //   eventType: EventEnum.BehaviourScore,
    //   eventName: 'Behaviour score',
    //   properties: {
    //     section: 'Don’t',
    //   },
    // });
    setShowDos(false);
    dosDontsBottomSheetRef.current?.present();
  };

  const openExplainedBs = () => {
    explainedBSSheetRef.current?.present();
  };

  const [lottieViewY, setLottieViewY] = useState(0);
  const [lottieViewHeight, setLottieViewHeight] = useState(0);
  const progress = useRef(new Animated.Value(0)).current;

  const onLottieViewLayout = (event: LayoutChangeEvent) => {
    const extraPadding = 112;
    setLottieViewY(event.nativeEvent.layout.y + extraPadding);
    setLottieViewHeight(event.nativeEvent.layout.height - extraPadding);
  };

  const handleScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const { contentOffset, layoutMeasurement } = event.nativeEvent;
    const scrollY = contentOffset.y;
    const screenHeight = layoutMeasurement.height;

    const lottieTop = lottieViewY;
    const lottieHeight = lottieViewHeight;
    const lottieBottom = lottieTop + lottieHeight;

    const visibleTop = Math.max(scrollY, lottieTop);
    const visibleBottom = Math.min(scrollY + screenHeight, lottieBottom);
    const visibleHeight = Math.max(0, visibleBottom - visibleTop);

    const requiredVisibleHeight = lottieHeight;
    const ratio = Math.min(
      1,
      Math.max(0, visibleHeight / requiredVisibleHeight)
    );
    Animated.timing(progress, {
      toValue: ratio,
      duration: 0,
      useNativeDriver: false,
    }).start();
  };

  const onPressScoreCircle = () => {
    console.log('==>Behaviour score: score circle');
    // AnalyticsManager.logEvent({
    //   eventType: EventEnum.MyProfileScreen,
    //   eventName: 'Behaviour score',
    // });
    navigateToScoreDetail();
  };

  const onPressTips = () => {
    console.log('==>Behaviour score: TIps');
    // AnalyticsManager.logEvent({
    //   eventType: EventEnum.MyProfileScreen,
    //   eventName: 'Behaviour score',
    // });
    navigateToScoreDetail();
  };

  const navigateToScoreDetail = () => {
    navigation.navigate('ScoreDetailScreen');
  };
  const negativeImpacts = behaviourScoreData?.recentImpacts?.filter(
    (impact: RecentImpactsResponse) =>
      impact.checklistState?.toLowerCase() != 'good'
  );
  return (
    <ScreenFrame>
      <View style={styles.wrapper}>
        <View style={[styles.header, wrapperStyle]}>
          <TopNavIconButton
            icon={
              <BackWithShaftIcon
                color={colors.background.white}
                size={dimensions[5]}
              />
            }
            onPress={navigateToPrevScreen}
          />
          <StyledText style={styles.title} variant="h3">
            Your Behaviour Score
          </StyledText>
          <TopNavIconButton
            icon={<FaqIcon size={dimensions[5]} />}
            onPress={openExplainedBs}
          />
        </View>
        <ScrollView
          bounces={false}
          contentContainerStyle={[styles.scrollContentStyle]}
          scrollEventThrottle={16}
          showsVerticalScrollIndicator={false}
          style={scrollWrapperStyle}
          onScroll={handleScroll}
        >
          <View style={styles.progrssInfo}>
            <ProgressView
              progress={behaviourScoreData?.userBehaviourScore || 0}
              onPress={onPressScoreCircle}
            />
            {!!negativeImpacts?.length && (
              <TipsToBecomeGreenFlagView
                recentImpact={negativeImpacts[0]}
                onPress={onPressTips}
              />
            )}
          </View>
          <ScoringCriteriaDetails />
          <HeartDivider />
          <View style={styles.whatWantToBe} onLayout={onLottieViewLayout}>
            <StyledText variant="h4">Who do you want to be?</StyledText>
            <StyledText variant="b2-m">🧠 Choose wisely</StyledText>
            <View style={styles.flagLottieWrapper}>
              <Pressable onPress={onTapRedFlag}>
                <AnimatedLottie
                  loop={false}
                  progress={progress}
                  source={require('@lottie/behaviour-score/red-flag.json')}
                  style={styles.greenRedFlagLottie}
                />
              </Pressable>
              <Pressable onPress={onTapGreenFlag}>
                <AnimatedLottie
                  loop={false}
                  progress={progress}
                  source={require('@lottie/behaviour-score/green-flag.json')}
                  style={styles.greenRedFlagLottie}
                />
              </Pressable>
            </View>
          </View>
        </ScrollView>
        <View style={styles.scoreLogicView}>
          <StyledText style={styles.scoreLogicText} variant="b1-mi">
            {userData?.gender === 'Male' ? ForMenText : ForWomenText}
          </StyledText>
        </View>
      </View>
      <BottomSheet ref={explainedBSSheetRef}>
        <ExplainedBehaviourScoreSheet />
      </BottomSheet>
      <BottomSheet ref={dosDontsBottomSheetRef}>
        <DosDontsBottomSheet showDos={showDos} />
      </BottomSheet>
    </ScreenFrame>
  );
};

const TipsToBecomeGreenFlagView = ({
  onPress,
  recentImpact,
}: {
  onPress: () => void;
  recentImpact?: RecentImpactsResponse;
}) => {
  const { data: userData } = useUserDetailsQuery();
  const { data } = useUserDetailsQuery({
    select: (data) => ({
      matchWithMaxAge: data.matchWithMaxAge,
      matchWithMinAge: data.matchWithMinAge,
    }),
  });
  const age = (userData ? getAge(userData?.dob) : 0) ?? 0;
  const text = getInfotext(
    recentImpact?.event,
    recentImpact?.checklistState,
    age,
    data?.matchWithMinAge || 0,
    data?.matchWithMaxAge || 0
  );
  return (
    <Pressable style={styles.tipsToBecome} onPress={onPress}>
      <GradientBorderCircle
        score={recentImpact?.checklistScore?.toString() || '0'}
        textColor={
          recentImpact?.checklistState === 'GOOD'
            ? colors.semantics.typoGreen
            : colors.semantics.cinnamonRedRed_1
        }
      />
      <View style={styles.infoViewInside}>
        <View style={styles.infoTitleView}>
          <AnimatedLottie
            autoPlay
            source={require('@lottie/behaviour-score/tips-to-becomre-green-flag.json')}
            style={styles.textlottie}
          />
          <ArrowIcon color={colors.background.tidalGreen} size={16} />
        </View>
        {recentImpact?.event ? (
          Array.isArray(text) ? (
            getInfoTextArray(text)
          ) : (
            <StyledText style={styles.infoText} variant="b2-m">
              {text}
            </StyledText>
          )
        ) : null}
      </View>
    </Pressable>
  );
};

const HeartDivider = () => {
  return (
    <FastImage
      source={require('@images/match-recommendation-screen/heart-divider-blue.webp')}
      style={styles.heartDivider}
    />
  );
};

type ProgressViewProps = {
  progress: number;
  onPress: () => void;
};
const ProgressView = ({ progress, onPress }: ProgressViewProps) => {
  const getFlagMessage = useCallback((progress: number) => {
    if (progress < 50) {
      return '🚩 Red flag alert: fix it';
    } else if (progress >= 50 && progress <= 69) {
      return '🚩 Giving red flag vibes';
    } else if (progress >= 70 && progress <= 84) {
      return '💚 You’re almost a green flag';
    } else if (progress >= 85 && progress <= 100) {
      return '💚 You’re a green forest';
    } else {
      return '❓ Invalid progress value';
    }
  }, []);
  return (
    <Pressable style={styles.progressWrapper} onPress={onPress}>
      <View style={styles.progressRingContainer}>
        <LinearGradient
          colors={['#0D3B5C', '#0E5E91']}
          style={styles.progressBg}
        />
        <GradientProgressRing
          color={colors.greenShades.gShadesGreen_1}
          completePercent={progress}
        />
        <View style={styles.progressText}>
          <OutlinedText
            outlineThickness={2.4}
            shadowVariant="lg"
            variant="h-ultra-max"
          >
            {progress}
          </OutlinedText>
        </View>
      </View>
      <View
        style={[
          styles.flagvibeChip,
          {
            backgroundColor: getFlagMessage(progress).includes('🚩')
              ? colors.semantics.cinnamonRedRed_2
              : colors.semantics.aquaGreenGreen_2,
          },
        ]}
      >
        <StyledText
          variant="b2-m"
          style={[
            styles.flagvibeText,
            {
              color: getFlagMessage(progress).includes('🚩')
                ? colors.semantics.cinnamonRed
                : colors.semantics.typoGreen,
            },
          ]}
        >
          {getFlagMessage(progress)}
        </StyledText>
      </View>
    </Pressable>
  );
};

export default BehaviorScoreHome;
