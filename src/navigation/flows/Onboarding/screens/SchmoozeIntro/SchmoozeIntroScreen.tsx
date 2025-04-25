import * as Haptics from 'expo-haptics';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ScreenFrame, Show, StyledText } from '@components';
import { Props } from './types';
import { View, ViewStyle } from 'react-native';
import AnimatedLottieView from 'lottie-react-native';
import styles from './styles';
import { LinearGradient } from 'expo-linear-gradient';
import FastImage from 'react-native-fast-image';
import { useUserDetailsQuery } from '@hooks';
import Svg from 'react-native-svg';
import Animated, {
  useAnimatedProps,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { colors } from '@foundation';
import { Circle } from 'react-native-svg';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);
const introLottie = {
  Female: require('@lottie/Onboarding/women-intro.json'),
  Male: require('@lottie/Onboarding/men-intro.json'),
  'Non-Binary': require('@lottie/Onboarding/non-binary-intro.json'),
};

const PROFILE_TOP = ['#052941', '#01121D'];
const SCREEN_BG = ['#04314E', '#010F18'];
const OVERLAY = [
  'rgba(0, 0, 0, 1)',
  'rgba(0, 0, 0, 0.97)',
  'rgba(0, 0, 0, 0.92)',
  'rgba(0, 0, 0, 0.84)',
  'rgba(0, 0, 0, 0.6)',
  'rgba(0, 0, 0, 0.4)',
];

const SchmoozeIntroScreen = ({ navigation }: Props) => {
  const navigateToIntroVibeCheckScreen = useCallback(() => {
    navigation.navigate('IntroVibeCheck');
  }, [navigation]);

  const { data: userDetails } = useUserDetailsQuery({
    select: (data) => ({
      firstImage: data.userMedia[0].photoUrl,
      gender: data.gender,
    }),
  });
  const [showConfetti, setShowConfetti] = useState(false);
  const lottieRef = useRef<AnimatedLottieView>(null);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const steps = [33, 66, 100];
    let index = 0;
    const interval = setInterval(() => {
      setProgress(steps[index]);
      index++;
      if (index >= steps.length) {
        clearInterval(interval);
      }
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      setTimeout(() => {
        navigateToIntroVibeCheckScreen();
      }, 2000);
      setShowConfetti(true);
    }, 10000);
    return () => clearTimeout(timeoutId);
  }, [navigateToIntroVibeCheckScreen]);

  useEffect(() => {
    setTimeout(() => {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }, 5000);
  }, []);

  return (
    <ScreenFrame screenName="Onboarding">
      <View style={styles.wrapper}>
        <LinearGradient
          colors={SCREEN_BG}
          locations={[0, 1]}
          style={styles.bgGradient}
        />
        <AnimatedLottieView
          autoPlay
          cacheComposition={false}
          source={introLottie[userDetails?.gender ?? 'Male']}
          style={styles.bglottie}
        />
        <LinearGradient
          colors={OVERLAY}
          end={{ x: 0, y: 1 }}
          locations={[0, 0.5, 0.65, 0.75, 0.9, 1]}
          start={{ x: 0, y: 0 }}
          style={styles.overlayGradient}
        />
        <Show
          when={showConfetti}
          fallback={
            <View style={styles.centerInfoWrap}>
              <View style={styles.profilePicCircular}>
                <ProgressRing
                  completePercent={progress}
                  style={styles.progressRing}
                />
                <FastImage
                  resizeMode="cover"
                  source={{ uri: userDetails?.firstImage ?? '' }}
                  style={styles.profileImage}
                />
              </View>
              <StyledText style={styles.weCuratingText} variant="h3">
                We’re curating profiles just for you—based on
              </StyledText>
              <AnimatedLottieView
                autoPlay
                cacheComposition={false}
                loop={false}
                source={require('@lottie/Onboarding/profile-pref-loc.json')}
                style={styles.profilePrefLoclottie}
              />
            </View>
          }
        >
          <View style={styles.matchPrefViewWrap}>
            <AnimatedLottieView
              ref={lottieRef}
              autoPlay
              cacheComposition={false}
              loop={false}
              source={require('@lottie/common/confetti-sw.json')}
              style={styles.confetti}
            />
            <ProgressRing
              completePercent={100}
              strokeWidth={2}
              style={styles.matchPrefProgressRing}
            />
            <View>
              <FastImage
                resizeMode="cover"
                source={{ uri: userDetails?.firstImage ?? '' }}
                style={styles.userProfile}
              />
              <LinearGradient
                colors={PROFILE_TOP}
                locations={[0, 1]}
                style={styles.profileImageTopGradient}
              />
            </View>
            <View style={styles.countInfoWrap}>
              <StyledText style={styles.countText} variant="h-ultra">
                7300
              </StyledText>
              <StyledText style={styles.peopleMatch} variant="b-ultra">
                people match your preference
              </StyledText>
            </View>
          </View>
        </Show>
      </View>
    </ScreenFrame>
  );
};

export default SchmoozeIntroScreen;

const ProgressRing = ({
  completePercent,
  style,
  strokeWidth = 3,
}: {
  completePercent: number;
  strokeWidth?: number;
  style?: ViewStyle;
}) => {
  const radius = 62.5;
  const circumference = 2 * Math.PI * radius;

  const progress = useSharedValue(0);

  const circleProps = useAnimatedProps(() => {
    const offset = circumference * (1 - progress.value);

    return {
      strokeDashoffset: offset,
    };
  });

  useEffect(() => {
    progress.value = withSpring(Math.min(1, completePercent / 100), {
      damping: 20,
      mass: 3,
    });
  }, [progress, completePercent]);

  return (
    <View style={style}>
      <Svg fill="none" viewBox="0 0 128 128">
        <AnimatedCircle
          animatedProps={circleProps}
          cx={64}
          cy={64}
          origin="64, 64"
          r={radius}
          rotation="-90"
          stroke={colors.background.tidalGreen}
          strokeDasharray={circumference}
          strokeLinecap="round"
          strokeWidth={strokeWidth}
        />
      </Svg>
    </View>
  );
};
