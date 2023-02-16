import { View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  withTiming,
} from 'react-native-reanimated';

import StyledText, { AnimatedStyledText } from '../../StyledText';
import RawInput from '../RawInput';
import Show from '../../Show';
import { ErrorInfoIcon } from '../shared';

import { colors } from '@foundation';
import styles from './styles';

import type { Props } from './types';

const TIMING_CONFIG = {
  duration: 150,
  easing: Easing.inOut(Easing.ease),
};

const RawField = ({
  label,
  invalidFeedbackText,
  isDisabled = false,
  isInvalid = false,
  ...props
}: Props) => {
  const labelStyle = useAnimatedStyle(() => {
    const color = isDisabled ? colors.dGray : colors.vampireBlack;
    return label ? { color: withTiming(color, TIMING_CONFIG) } : {};
  });

  const feedbackStyle = useAnimatedStyle(() => {
    return { opacity: withTiming(isInvalid ? 1 : 0) };
  });

  const isErrorFeedbackVisible =
    isInvalid && !!invalidFeedbackText && invalidFeedbackText.length > 0;

  return (
    <View style={styles.wrapper}>
      <Show when={!!label}>
        <AnimatedStyledText style={labelStyle} variant="b2-m">
          {label}
        </AnimatedStyledText>
      </Show>
      <RawInput isDisabled={isDisabled} isInvalid={isInvalid} {...props} />
      <Show when={isErrorFeedbackVisible}>
        <Animated.View style={[styles.errorStack, feedbackStyle]}>
          <ErrorInfoIcon />
          <StyledText style={styles.feedbackText} variant="b2-m">
            {invalidFeedbackText}
          </StyledText>
        </Animated.View>
      </Show>
    </View>
  );
};

export default RawField;
