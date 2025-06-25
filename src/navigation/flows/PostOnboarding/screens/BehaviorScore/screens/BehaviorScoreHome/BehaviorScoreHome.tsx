import { Props, WhoDoYouWantToBeProps } from './types';
import { Pressable, View } from 'react-native';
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
  ScoringCriteriaDetails,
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

  const onTapGreenFlag = () => {
    console.log('===>  green');
  };
  const onTapRedFlag = () => {
    console.log('===> red');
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
          contentContainerStyle={[styles.scrollContentStyle]}
          showsVerticalScrollIndicator={false}
          style={scrollWrapperStyle}
        >
          <View style={styles.progrssInfo}>
            <View style={styles.progressView} />
            <TipsToBecomeGreenFlagView />
          </View>
          <ScoringCriteriaDetails />
          <HeartDivider />
          <WhatDoYouWantToBe
            onTapGreenFlag={onTapGreenFlag}
            onTapRedFlag={onTapRedFlag}
          />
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

const HeartDivider = () => {
  return (
    <FastImage
      source={require('@images/match-recommendation-screen/heart-divider-blue.webp')}
      style={styles.heartDivider}
    />
  );
};

const WhatDoYouWantToBe = ({
  onTapGreenFlag,
  onTapRedFlag,
}: WhoDoYouWantToBeProps) => {
  return (
    <View style={styles.whatWantToBe}>
      <StyledText variant="h4">Who do you want to be?</StyledText>
      <StyledText variant="b2-m">🧠 Choose wisely</StyledText>
      <View style={styles.flagLottieWrapper}>
        <Pressable onPress={onTapRedFlag}>
          <AnimatedLottieView
            autoPlay
            loop={false}
            source={require('@lottie/behaviour-score/red-flag.json')}
            style={styles.greenRedFlagLottie}
          />
        </Pressable>
        <Pressable onPress={onTapGreenFlag}>
          <AnimatedLottieView
            autoPlay
            loop={false}
            source={require('@lottie/behaviour-score/green-flag.json')}
            style={styles.greenRedFlagLottie}
          />
        </Pressable>
      </View>
    </View>
  );
};

export default BehaviorScoreHome;
