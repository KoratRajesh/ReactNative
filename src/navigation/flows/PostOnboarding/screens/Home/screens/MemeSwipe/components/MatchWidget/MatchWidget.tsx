import { useEffect, useRef, useState } from 'react';
import { Image, View } from 'react-native';
import LottieView from 'lottie-react-native';
// import HapticFeedback from 'react-native-haptic-feedback';
import * as Haptics from 'expo-haptics';
import { keychainStorage } from '@storage';

import { Show, StyledText } from '@components';

import styles from './styles';

import { useMatchSuggestionListQuery } from '@hooks';
import ProgressBarWidget from '../ProgressBarWidget';
import {
  Props,
  MatchImagesWidgetProps,
  TemplateSingleIconWidgetProps,
} from './types';
import { borderRadii, dimensions } from '@foundation';
import { LinearGradient } from 'expo-linear-gradient';

//keychain key to check for first time use
const BOOLEAN_KEY = 'myBooleanKey6'; // ?

const dummyUrl1 =
  'https://res.cloudinary.com/schmooze/image/upload/v1655028899/Profile_Pics/emma.jpg';
const dummyUrl2 =
  'https://res.cloudinary.com/schmooze/image/upload/v1679555234/templates/dummy_match_female.png';
Image.prefetch(dummyUrl1);
Image.prefetch(dummyUrl2);

const textMap = {
  case1: <StyledText variant="b2-m">Swipe & unlock matchrecs</StyledText>,
  case2: <StyledText variant="b2-m">Respond to your matchrecs</StyledText>,
  case3: (
    <StyledText variant="b2-m">Swipe memes to unlock more matchrecs</StyledText>
  ),
  case4: (
    <StyledText variant="b2-m">
      Respond to your matchrecs to continue swiping
    </StyledText>
  ),
  case5: (
    <StyledText variant="b2-m">
      Swipe again tomorrow at 12 AM for more matchrecs
    </StyledText>
  ),
  case6: (
    <StyledText variant="b2-m">
      You are all out of matchrecs for today!
    </StyledText>
  ),
};

const iconMap = {
  fiftyPercentLottie: (
    <LottieView
      autoPlay
      source={require('@assets/lottie/respond-fiftypercent.json')}
      //   onAnimationFinish={heartFinishHandler}
      style={styles.lottieFastFoward}
    />
  ),
  cloudIcon: (
    <Image
      source={require('@images/meme-swipe-screen/cloud-icon.webp')}
      style={styles.cloudIcon}
    />
  ),
};

const MatchWidget = ({ outOfMemes, swipeRef }: Props) => {
  const { data, isLoading } = useMatchSuggestionListQuery({
    onSuccess: () => console.log(`Data Fetched`),
  });
  const [isLottie, setIsLottie] = useState(false);
  const [isFirstTime, setIsFirstTime] = useState(true);
  const isLocked = useRef(true);

  const checkFirstTimeUse = async () => {
    const firstTimeString = await keychainStorage.getItemAsync(BOOLEAN_KEY);
    console.log(firstTimeString);
    const isFirstTimeResult =
      firstTimeString === null || firstTimeString === undefined;
    setIsFirstTime(isFirstTimeResult);
    if (isFirstTimeResult) {
      keychainStorage.setItemAsync(BOOLEAN_KEY, 'TRUE');
    }
  };
  useEffect(() => {
    checkFirstTimeUse();
  }, []);

  if (isLoading) {
    return <LoadingWidget />;
  }

  if (data) {
    //TODO: Handle all cases when queue is empty
    if (data.matchMap.size === 0) {
      if (data?.recoStatus === 'HAS_EXHAUSTED_DAILY_MATCH_LIMIT') {
        return (
          <TemplateSingleIconWidget icon={'cloudIcon'} textCase={'case5'} />
        );
      } else if (outOfMemes) {
        return (
          <TemplateSingleIconWidget icon={'cloudIcon'} textCase={'case6'} />
        );
      }
    }

    if (data.matchMap.size > 12) {
      return (
        <TemplateSingleIconWidget
          icon={'fiftyPercentLottie'}
          textCase={'case4'}
        />
      );
    }

    if (data.matchMap.size === 1) {
      const matchDataList = Array.from(data.matchMap);
      const matchData = matchDataList[0][1];
      const url1 = matchData.profilePhotoUrl;

      return (
        <MatchImagesWidget
          isLocked1={false}
          //   isLocked2={true}
          textCase="case2"
          uri1={url1}
          uri2={dummyUrl2}
        />
      );
    }

    if (data.matchMap.size > 1) {
      if (isLocked.current) {
        setIsLottie(true);
        const feedbackType = Haptics.ImpactFeedbackStyle.Medium;
        Haptics.impactAsync(feedbackType);
      }
      // setIsFirstTime(false);  -> too many rendered
      isLocked.current = false;
      const matchDataList = Array.from(data.matchMap);
      const user1 = matchDataList[0];
      const user2 = matchDataList[1];
      const url1 = user1[1].profilePhotoUrl;
      const url2 = user2[1].profilePhotoUrl;

      return (
        <Show
          when={isLottie}
          fallback={
            <MatchImagesWidget
              isLocked1={false}
              isLocked2={false}
              textCase="case2"
              uri1={url1}
              uri2={url2}
            />
          }
        >
          <View style={styles.wrapper}>
            <View style={styles.textWrapper}>{textMap['case2']}</View>

            <View style={styles.visualContainer}>
              <View style={styles.rightIconContainer}>
                <LottieView
                  autoPlay
                  loop={false}
                  source={require('@assets/lottie/match-reveal.json')}
                  style={styles.lottieHeartAnimation}
                  onAnimationFinish={() => {
                    setIsLottie(false);
                  }}
                />
              </View>
            </View>
          </View>
        </Show>
      );
    }
  }

  isLocked.current = true;
  return (
    <Show
      when={isFirstTime}
      fallback={
        <MatchImagesWidget textCase="case1" uri1={dummyUrl1} uri2={dummyUrl2} />
      }
    >
      <View style={styles.wrapper}>
        <View style={styles.textWrapper}>
          {textMap['case1']}

          {/* Progress Bar */}
          <View style={styles.progressBarConatiner}>
            <ProgressBarWidget progress={swipeRef.current} />
            <View>
              <Image
                source={require('@images/meme-swipe-screen/heart.webp')}
                style={styles.heartIcon}
              />
            </View>
          </View>
        </View>

        <View style={styles.visualContainer}>
          {/* Left image */}
          <View style={styles.imageBorder}>
            <View style={styles.lockIconContainer}>
              <Image
                source={require('@images/meme-swipe-screen/lock-widget.webp')}
                style={styles.lockIcon}
              />
            </View>
            <Image
              blurRadius={50}
              source={{ uri: dummyUrl1 }}
              style={styles.image}
            />
          </View>
          {/* Right image */}
          <View>
            <View style={styles.lockIconContainer}>
              <Image
                source={require('@images/meme-swipe-screen/lock-widget.webp')}
                style={styles.lockIcon}
              />
            </View>
            <Image
              blurRadius={50}
              source={{ uri: dummyUrl2 }}
              style={styles.imageSecond}
            />
          </View>
        </View>
      </View>
    </Show>
  );
};

export default MatchWidget;

const LoadingWidget = () => {
  const COLORS = ['#B2CED9', '#97DBF6'];
  return (
    <View style={styles.wrapper}>
      {/* Text Part */}
      <View
        style={{
          alignSelf: 'center',
          flex: 1,
          gap: dimensions[2],
          paddingHorizontal: dimensions[4],
        }}
      >
        <View
          style={{
            height: dimensions[2],
            // flex: 1,
          }}
        >
          <LinearGradient
            colors={COLORS}
            end={{ x: 1, y: 0 }}
            start={{ x: 0, y: 0 }}
            style={styles.loadingSmallBar}
          />
        </View>

        <View
          style={{
            //   alignSelf: 'center',
            borderRadius: borderRadii.lg,
            height: dimensions[2],
            width: '75%',
            // flex: 1,
          }}
        >
          <LinearGradient
            colors={COLORS}
            end={{ x: 1, y: 0 }}
            start={{ x: 0, y: 0 }}
            style={styles.loadingSmallBar}
          />
        </View>
      </View>

      {/* Image part */}
      <View
        style={{
          alignSelf: 'center',
          //   backgroundColor: colors.perfumePurple,
          flex: 0.5,
          flexDirection: 'row',
          //   gap: dimensions[2],
          //   height: dimensions[7],
          //   justifyContent: 'center',
        }}
      >
        <View style={styles.loadingImageBorder}>
          <View style={styles.loadingImagePlaceholder} />
        </View>
        <View style={styles.loadingImagePlaceholder} />
      </View>
    </View>
  );
};

const MatchImagesWidget = ({
  textCase,
  uri1,
  uri2,
  isLocked1 = true,
  isLocked2 = true,
}: MatchImagesWidgetProps) => {
  const blurRadius1 = isLocked1 ? 50 : 0;
  const blurRadius2 = isLocked2 ? 50 : 0;

  return (
    <View style={styles.wrapper}>
      {/* Text Part */}
      <View style={styles.textWrapper}>{textMap[`${textCase}`]}</View>

      {/* Image Part */}
      <View style={styles.visualContainer}>
        {/* Left image */}
        <View style={styles.imageBorder}>
          <Show when={isLocked1}>
            <View style={styles.lockIconContainer}>
              <Image
                source={require('@images/meme-swipe-screen/lock-widget.webp')}
                style={styles.lockIcon}
              />
            </View>
          </Show>
          <Image
            blurRadius={blurRadius1}
            source={{ uri: uri1 }}
            style={styles.image}
          />
        </View>

        {/* Right image */}
        <View>
          <Show when={isLocked2}>
            <View style={styles.lockIconContainer}>
              <Image
                source={require('@images/meme-swipe-screen/lock-widget.webp')}
                style={styles.lockIcon}
              />
            </View>
          </Show>
          <Image
            blurRadius={blurRadius2}
            source={{ uri: uri2 }}
            style={styles.imageSecond}
          />
        </View>
      </View>
    </View>
  );
};

const TemplateSingleIconWidget = ({
  textCase,
  icon,
}: TemplateSingleIconWidgetProps) => (
  <View style={styles.wrapper}>
    <View style={styles.textWrapper}>{textMap[textCase]}</View>

    <View style={styles.visualContainer}>
      <View style={styles.rightIconContainer}>{iconMap[icon]}</View>
    </View>
  </View>
);
