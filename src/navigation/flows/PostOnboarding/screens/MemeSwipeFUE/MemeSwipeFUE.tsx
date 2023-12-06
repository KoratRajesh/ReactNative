import { View } from 'react-native';
import {
  ArrowIcon,
  IconButton,
  OutlinedText,
  ProgressBar,
  ScreenFrame,
  StyledText,
  TickIcon,
} from '@components';
import { colors, dimensions } from '@foundation';

import AnimatedLottieView from 'lottie-react-native';
import { useRef, useState } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import styles from './styles';
// import { Props } from './types';

const gradientColors = ['#C8E6FA', '#E8F4FD'];
const assetMapping = {
  1: {
    metaText:
      'After every few swipes, you’ll see a profile compatible with your humor',
    lottie: require('@lottie/match-fue/match-fue-one.json'),
    title: 'Swipe memes to see profile',
  },
  2: {
    metaText: 'Swipe right on the meme if you like it, and left if you don’t',
    lottie: require('@lottie/match-fue/match-fue-two.json'),
    title: '',
  },
  3: {
    metaText: 'Swipe up on the meme if you relate to it',
    lottie: require('@lottie/match-fue/match-fue-three.json'),
    title: '',
  },
};
// ...

const MemeSwipeFUE = () => {
  const { top } = useSafeAreaInsets();
  const lottieRef = useRef<AnimatedLottieView>(null);
  const wrapStyles = { paddingTop: Math.max(dimensions[12], top) };
  const [step, setStep] = useState(1);
  const changeStep = (action: 'increase' | 'decrease') => {
    if (action === 'increase') {
      if (step === 3) return;
      setStep((prev) => prev + 1);
    } else {
      if (step === 1) return;
      setStep((prev) => prev - 1);
    }
  };

  return (
    <ScreenFrame colors={gradientColors}>
      <View style={wrapStyles}>
        <OutlinedText style={styles.welcomeText} variant="h2-pro">
          Welcome
        </OutlinedText>
        <View style={styles.lottieWrapper}>
          <AnimatedLottieView
            ref={lottieRef}
            autoPlay
            loop
            source={assetMapping[step].lottie}
            style={{ flex: 1 }}
          />
        </View>
      </View>
      <View style={styles.metaTextWrapper}>
        <StyledText style={styles.text} variant="h3">
          {assetMapping[step].title}
        </StyledText>
        <StyledText style={styles.text}>
          {assetMapping[step].metaText}
        </StyledText>
      </View>
      <View style={styles.bottomWrapper}>
        <IconButton
          colorScheme="whiteBg"
          isDisabled={step == 1}
          size="lg"
          icon={
            <View style={styles.leftIcon}>
              <ArrowIcon size={dimensions[5]} />
            </View>
          }
          onPress={() => changeStep('decrease')}
        />
        <View style={styles.progressBarWrapper}>
          <View style={{ flex: 1 }}>
            <ProgressBar
              backgroundColor={colors.paleBlue}
              borderColor={colors.transparent}
              color={colors.steelBlue}
              progress={(step * 100) / 3}
              variant="sm"
            />
          </View>
          <StyledText>{step}/3</StyledText>
        </View>
        <IconButton
          colorScheme="whiteBg"
          size="lg"
          icon={
            step == 3 ? (
              <TickIcon size={dimensions[5]} />
            ) : (
              <ArrowIcon size={dimensions[5]} />
            )
          }
          onPress={() => changeStep('increase')}
        />
      </View>
    </ScreenFrame>
  );
};

export default MemeSwipeFUE;
