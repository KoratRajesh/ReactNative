import { forwardRef } from 'react';
import { TextInput as RNTextInput } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  withTiming,
} from 'react-native-reanimated';

import { Stack } from '../../Stack';
import { AnimatedStyledText, StyledText } from '../../StyledText';
import { TextInput } from '../TextInput';
import { ErrorInfoIcon } from '../shared';

import { colors, dimensions } from '@foundation';
import styles from './styles';

import { Props } from './types';

const TIMING_CONFIG = {
  duration: 150,
  easing: Easing.inOut(Easing.ease),
};

const TextField = forwardRef<RNTextInput, Props>(
  (
    {
      label,
      invalidFeedbackText,
      isDisabled = false,
      isInvalid = false,
      ...props
    },
    ref
  ) => {
    const labelStyle = useAnimatedStyle(() => {
      const color = isDisabled ? colors.dGray : colors.vampireBlack;
      return label ? { color: withTiming(color, TIMING_CONFIG) } : {};
    });

    const isFeedbackVisible = isInvalid && !!invalidFeedbackText;
    const feedbackStyle = useAnimatedStyle(() => {
      return { opacity: withTiming(isInvalid ? 1 : 0) };
    });

    return (
      <Stack gap={dimensions[2]} style={styles.wrapper}>
        {label ? (
          <AnimatedStyledText style={labelStyle} variant="b2-m">
            {label}
          </AnimatedStyledText>
        ) : null}
        <TextInput
          ref={ref}
          isDisabled={isDisabled}
          isInvalid={isInvalid}
          {...props}
        />
        {isFeedbackVisible ? (
          <Animated.View style={feedbackStyle}>
            <Stack
              direction="row"
              gap={dimensions[1]}
              style={styles.errorStack}
            >
              <ErrorInfoIcon />
              <StyledText style={styles.feedbackText} variant="b2-m">
                {invalidFeedbackText}
              </StyledText>
            </Stack>
          </Animated.View>
        ) : null}
      </Stack>
    );
  }
);

export { TextField };
