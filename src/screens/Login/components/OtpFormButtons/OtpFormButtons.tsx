import { useState } from 'react';

import { Button, Stack, StyledText } from '@components';

import styles from './styles';
import { dimensions } from '@foundation';

import { Props, ResendOtpButtonProps } from './types';

const OtpFormButtons = ({
  onAnotherMethodButtonPress,
  onResendOtpButtonPress,
}: Props) => {
  return (
    <Stack gap={dimensions[4]}>
      <StyledText style={styles.loginText} variant="b2-m">
        Didn&apos;t receive a code?
      </StyledText>
      <Stack gap={dimensions[3]}>
        <ResendOtpButton onPress={onResendOtpButtonPress} />
        <Button
          colorScheme="white"
          label="Try another method"
          variant="secondary"
          onPress={onAnotherMethodButtonPress}
        />
      </Stack>
    </Stack>
  );
};

const ResendOtpButton = ({ onPress }: ResendOtpButtonProps) => {
  const [countdown, setCountdown] = useState(0);

  const pressHandler = () => {
    onPress();

    setCountdown(30);
    const interval = setInterval(() => {
      setCountdown((currentCount) => {
        const updatedCount = currentCount - 1;
        if (updatedCount === 0) {
          clearInterval(interval);
        }
        return updatedCount;
      });
    }, 1000);
  };

  const buttonLabel =
    countdown === 0 ? 'Send another code' : `Send another code (${countdown}s)`;

  return (
    <Button
      colorScheme="yellow"
      isDisabled={countdown !== 0}
      label={buttonLabel}
      variant="primary"
      onPress={pressHandler}
    />
  );
};

export { OtpFormButtons };
