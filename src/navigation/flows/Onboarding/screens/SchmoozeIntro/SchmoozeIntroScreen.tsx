import { useCallback, useEffect, useRef, useState } from 'react';
import { ScreenFrame, Show, StyledText } from '@components';
import { Props } from './types';
import { View, Animated as RNAnimated, Dimensions } from 'react-native';
import AnimatedLottieView from 'lottie-react-native';
import styles from './styles';
import { LinearGradient } from 'expo-linear-gradient';
import FastImage from 'react-native-fast-image';
import { useUserDetailsQuery } from '@hooks';
import { ProgressRing } from './components';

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

const screenHeight = Dimensions.get('window').height;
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

  const translateY = useRef(new RNAnimated.Value(screenHeight)).current;

  useEffect(() => {
    const timeout = setTimeout(() => {
      RNAnimated.timing(translateY, {
        toValue: 0,
        duration: 800,
        useNativeDriver: true,
      }).start();
    }, 1000);
    return () => clearTimeout(timeout);
  }, [translateY]);

  useEffect(() => {
    const steps = [25, 45, 70, 100];
    let index = 0;
    let timeout;
    const updateProgress = () => {
      setProgress(steps[index]);
      index++;
      if (index < steps.length) {
        timeout = setTimeout(updateProgress, 3000);
      }
    };
    timeout = setTimeout(updateProgress, 2000);
    return () => clearTimeout(timeout);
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

  // useEffect(() => {
  //   setTimeout(() => {
  //     Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  //   }, 5000);
  // }, []);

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
            <RNAnimated.View
              style={[styles.centerInfoWrap, { transform: [{ translateY }] }]}
            >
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
            </RNAnimated.View>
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
