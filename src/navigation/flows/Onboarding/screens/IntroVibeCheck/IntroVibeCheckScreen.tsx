// import * as Haptics from 'expo-haptics';
import { useRef, useState } from 'react';
import { PrimaryButton, ScreenFrame } from '@components';
import { Props } from './types';
import { View } from 'react-native';
import AnimatedLottieView from 'lottie-react-native';
import styles from './styles';
import { LinearGradient } from 'expo-linear-gradient';
import { useUserDetailsQuery } from '@hooks';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { dimensions } from '@foundation';
import Animated, { FadeInDown } from 'react-native-reanimated';

const introLottie = {
  Female: require('@lottie/Onboarding/vibe-check-women.json'),
  Male: require('@lottie/Onboarding/vibe-check-men.json'),
  'Non-Binary': require('@lottie/Onboarding/vibe-check-women.json'),
};
const SCREEN_BG = ['#04314E', '#010F18'];

const IntroVibeCheckScreen = ({ navigation }: Props) => {
  const { bottom } = useSafeAreaInsets();
  const wrapperStyle = { paddingBottom: Math.max(bottom, dimensions[8]) };
  const { data: userDetails } = useUserDetailsQuery({
    select: (data) => ({
      firstImage: data.userMedia[0].photoUrl,
      gender: data.gender,
    }),
  });
  const [showGetStarted, setShowGetStarted] = useState(false);
  const lottieRef = useRef<AnimatedLottieView>(null);

  // useEffect(() => {
  //   setTimeout(() => {
  //Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  //   }, 5000);
  // }, []);

  const onAnimationFinish = () => {
    setShowGetStarted(true);
  };
  const navigateToPremissionsScreen = () => {
    navigation.navigate('AppIntroVideo'); //MemeSwipeFUE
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
        {showGetStarted ? (
          <Animated.View
            entering={FadeInDown.duration(600)}
            style={[styles.footerWrap, wrapperStyle]}
          >
            <PrimaryButton
              label="Start Schmoozing"
              variant="white"
              onPress={navigateToPremissionsScreen}
            />
          </Animated.View>
        ) : null}
      </View>
    </ScreenFrame>
  );
};

export default IntroVibeCheckScreen;
