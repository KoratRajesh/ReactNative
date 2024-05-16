import { useRef } from 'react';
import { View } from 'react-native';
import AnimatedLottieView from 'lottie-react-native';

import { BaseButton, Show, StyledText } from '@components';
import { colors } from '@foundation';

import styles from './styles';
import { Props } from './types';
const EmailSuccessSheet = ({ onSuccess, successEmailText }: Props) => {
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
        <Show when={successEmailText.header.length > 0}>
          <StyledText style={styles.text} variant="h3">
            {successEmailText.header}
          </StyledText>
        </Show>
        <Show when={successEmailText.body.length > 0}>
          <StyledText
            style={[styles.text, { color: colors._newColors.typography.onyx }]}
          >
            {successEmailText.body}
          </StyledText>
        </Show>
      </View>
      <View style={styles.btnWrapper}>
        <BaseButton label="Okay, got it" onPress={onSuccess} />
      </View>
    </View>
  );
};

export default EmailSuccessSheet;
