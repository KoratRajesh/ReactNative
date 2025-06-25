import { Props } from './types';
import { View } from 'react-native';
import {
  ArrowIcon,
  BackWithShaftIcon,
  BottomSheet,
  BottomSheetRef,
  FaqIcon,
  ScreenFrame,
  StyledText,
  TopNavIconButton,
} from '@components';
import styles from './styles';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, dimensions } from '@foundation';
import { ScrollView } from 'react-native-gesture-handler';
import AnimatedLottieView from 'lottie-react-native';
import { useRef } from 'react';
import { GradientBorderCircle } from '../../../UserProfile/screens/UserProfileOverview/components';
import {
  DosDontsBottomSheet,
  ExplainedBehaviourScoreSheet,
} from '../../components';
import FastImage from '@d11/react-native-fast-image';
import { useUserDetailsQuery } from '@hooks';

const ForWomenText = 'Higher score = Higher chance\nto get quality matches';
const ForMenText = 'HigHigher score = Higher chance\nto get more matches';

const BehaviorScoreHome = ({ navigation }: Props) => {
  const explainedBSSheetRef = useRef<BottomSheetRef>(null);
  const dosDontsBottomSheetRef = useRef<BottomSheetRef>(null);

  const { data: userData } = useUserDetailsQuery({
    select: (data) => ({
      gender: data.gender,
    }),
  });

  const { top } = useSafeAreaInsets();
  const wrapperStyle = {
    paddingTop: Math.max(top, dimensions[12]),
  };
  const scrollWrapperStyle = {
    paddingTop: Math.max(top, dimensions[12]),
  };

  const navigateToPrevScreen = () => {
    if (navigation.canGoBack()) navigation.goBack();
  };

  const openExplainedBs = () => {
    explainedBSSheetRef.current?.present();
    // dosDontsBottomSheetRef.current?.present();
  };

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
          showsVerticalScrollIndicator={false}
          style={scrollWrapperStyle}
        >
          <View style={styles.progrssInfo}>
            <View style={styles.progressView} />
            <TipsToBecomeGreenFlagView />
          </View>
          <ScoringCriteriaInfo />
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
        <DosDontsBottomSheet />
      </BottomSheet>
    </ScreenFrame>
  );
};

const TipsToBecomeGreenFlagView = () => {
  return (
    <View style={styles.tipsToBecome}>
      <GradientBorderCircle score="-10" />
      <View style={styles.infoViewInside}>
        <View style={styles.infoTitleView}>
          <AnimatedLottieView
            autoPlay
            source={require('@lottie/behaviour-score/tips-to-becomre-green-flag.json')}
            style={styles.textlottie}
          />
          <ArrowIcon color={colors.background.tidalGreen} size={16} />
        </View>
        <StyledText style={styles.infoText} variant="b2-m">
          Rushed swipes detected. swiping too quickly will affect your match
          quality
        </StyledText>
      </View>
    </View>
  );
};

const ScoringCriteriaInfo = () => {
  return (
    <View style={styles.scoringCriteriaWrap}>
      <View style={styles.scInsideWrap}>
        <FastImage
          source={require('@images/behaviour-score/meter.webp')}
          style={styles.meterIcon}
        />
        <StyledText variant="h3">Scoring criteria</StyledText>
        {/* <Show when={isDividerVisible}>
            <FastImage
              style={styles.heartDivider}
              source={
                variant === 'blue'
                  ? require('@images/match-recommendation-screen/heart-divider-blue.webp')
                  : require('@images/match-recommendation-screen/heart-divider-green.webp')
              }
            />
          </Show> */}
      </View>
    </View>
  );
};

export default BehaviorScoreHome;
