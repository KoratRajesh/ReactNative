import { useRef } from 'react';
import { View } from 'react-native';
import AnimatedLottieView from 'lottie-react-native';

import { BaseButton, StyledText } from '@components';
import { colors } from '@foundation';

import styles from './styles';
import { Props } from './types';
const EmailSuccessSheet = ({ onSuccess }: Props) => {
  const lottieRef = useRef<AnimatedLottieView>(null);
  return (
    <View style={styles.wrapper}>
      <AnimatedLottieView
        ref={lottieRef}
        autoPlay
        loop={false}
        source={require('@lottie/common/success.json')}
        style={styles.lottie}
      />
      <View style={styles.textWrapper}>
        <StyledText style={styles.text} variant="h3">
          Your account is secured
        </StyledText>
        <StyledText style={[styles.text, { color: colors.onyx }]}>
          You can now use your gmail address for account recovery.
        </StyledText>
      </View>
      <View style={styles.btnWrapper}>
        <BaseButton label="Okay, got it" onPress={onSuccess} />
      </View>
    </View>
  );
};

export default EmailSuccessSheet;
