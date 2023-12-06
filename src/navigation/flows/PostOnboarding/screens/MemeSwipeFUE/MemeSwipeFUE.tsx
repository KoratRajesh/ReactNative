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
import { FueItem } from './components';

const gradientColors = ['#C8E6FA', '#E8F4FD'];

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
      </View>
      <View style={{ flex: 1 }}>
        <FueItem ref={lottieRef} step={step} />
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
