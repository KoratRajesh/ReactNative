import * as Haptics from 'expo-haptics';
import { useEffect, useRef, useState } from 'react';
import { ScreenFrame, Show, StyledText } from '@components';
import { Props } from './types';
import { Pressable, View } from 'react-native';
import AnimatedLottieView from 'lottie-react-native';
import styles from './styles';
import { LinearGradient } from 'expo-linear-gradient';
import { useUserDetailsQuery } from '@hooks';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { dimensions } from '@foundation';

const introLottie = {
  Female: require('@lottie/Onboarding/vibe-check-women.json'),
  Male: require('@lottie/Onboarding/vibe-check-men.json'),
  'Non-Binary': require('@lottie/Onboarding/vibe-check-women.json'),
};
const SCREEN_BG = ['#04314E', '#010F18'];

const IntroVibeCheckScreen = ({ navigation }: Props) => {
  const { bottom } = useSafeAreaInsets();
  const buttonWrapperStyle = { paddingBottom: Math.max(bottom, dimensions[8]) };
  const { data: userDetails } = useUserDetailsQuery({
    select: (data) => ({
      firstImage: data.userMedia[0].photoUrl,
      gender: data.gender,
    }),
  });
  const [showGetStarted, setShowGetStarted] = useState(false);
  const lottieRef = useRef<AnimatedLottieView>(null);

  useEffect(() => {
    setTimeout(() => {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }, 5000);
  }, []);

  const onAnimationFinish = () => {
    setShowGetStarted(true);
  };
  const navigateToPremissionsScreen = () => {
    navigation.navigate('MemeSwipeFUE');
  };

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
          source={introLottie[userDetails?.gender ?? 'Male']}
          style={styles.lottie}
          onAnimationFinish={onAnimationFinish}
        />
        <Show when={showGetStarted}>
          <View style={[styles.footerWrap, buttonWrapperStyle]}>
            <Pressable
              style={styles.getStartedButton}
              onPress={navigateToPremissionsScreen}
            >
              <StyledText style={styles.getStartedWrap} variant="h4">
                Get started
              </StyledText>
            </Pressable>
          </View>
        </Show>
      </View>
    </ScreenFrame>
  );
};

export default IntroVibeCheckScreen;
