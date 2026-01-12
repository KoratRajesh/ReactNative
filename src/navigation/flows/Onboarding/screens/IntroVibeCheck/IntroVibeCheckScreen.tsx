import { PrimaryButton, ScreenFrame } from '@components';
import { dimensions } from '@foundation';
import { useUserDetailsQuery } from '@hooks';
import { AnalyticsManager, EventEnum } from '@managers';
import { Gender } from '@types';
import { LinearGradient } from 'expo-linear-gradient';
import AnimatedLottieView from 'lottie-react-native';
import { useEffect, useMemo, useRef, useState } from 'react';
import { View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import styles from './styles';
import { Props } from './types';

const introLottie = {
  Female: require('@lottie/Onboarding/vibe-check-women.json'),
  Male: require('@lottie/Onboarding/vibe-check-men.json'),
  'Non-Binary': require('@lottie/Onboarding/vibe-check-women.json'),
};
const SCREEN_BG = ['#04314E', '#010F18'];

const IntroVibeCheckScreen = ({ navigation }: Props) => {
  const { bottom } = useSafeAreaInsets();
  const wrapperStyle = { paddingBottom: Math.max(bottom, dimensions[8]) };
  const [showGetStarted, setShowGetStarted] = useState(false);
  const lottieRef = useRef<AnimatedLottieView>(null);
  const { data: userDetails } = useUserDetailsQuery({
    select: (data) => ({
      firstImage: data.userMedia[0]?.photoUrl,
      matchWithGenders: data.matchWithGenders,
    }),
  });

  const useIntroLottie = (): Gender => {
    return useMemo(() => {
      const hasMale = userDetails?.matchWithGenders.includes('Male');
      const hasFemale = userDetails?.matchWithGenders.includes('Female');
      const hasNonBinary = userDetails?.matchWithGenders.includes('Non-Binary');

      if (hasNonBinary) return 'Non-Binary';
      if (hasMale && hasFemale) return 'Female';
      if (hasMale) return 'Male';
      if (hasFemale) return 'Female';
      return 'Male';
    }, []);
  };

  const onAnimationFinish = () => {
    setShowGetStarted(true);
  };
  const navigateToAppIntroVideoScreen = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.OnboardingAnimationIntro,
      eventName: 'Start schmoozing button',
    });
    navigation.navigate('AppIntroVideo');
  };

  useEffect(() => {
    const listener = navigation.addListener('beforeRemove', (e) => {
      e.preventDefault();
    });
    return listener;
  }, [navigation]);

  return (
    <ScreenFrame screenName="Onboarding">
      <View style={styles.wrapper}>
        <LinearGradient
          colors={SCREEN_BG}
          locations={[0, 1]}
          style={styles.bgGradient}
        />
        <AnimatedLottieView
          ref={lottieRef}
          autoPlay
          cacheComposition={false}
          loop={false}
          source={introLottie[useIntroLottie()]}
          style={styles.lottie}
          onAnimationFinish={onAnimationFinish}
        />
        {showGetStarted ? (
          <Animated.View
            entering={FadeInDown.duration(600)}
            style={[styles.footerWrap, wrapperStyle]}
          >
            <PrimaryButton
              label="Start Schmoozing"
              variant="white"
              onPress={navigateToAppIntroVideoScreen}
            />
          </Animated.View>
        ) : null}
      </View>
    </ScreenFrame>
  );
};

export default IntroVibeCheckScreen;
