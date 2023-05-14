import { useCallback, useEffect, useState } from 'react';
import { View } from 'react-native';

import { Button, StyledText } from '@components';

import styles from './styles';

import type { Props, ResendOtpButtonProps } from './types';

const OtpFormButtons = ({
  onAnotherMethodButtonPress,
  onResendOtpButtonPress,
}: Props) => {
  return (
    <View style={styles.wrapper}>
      <StyledText style={styles.loginText} variant="b2-m">
        Didn&apos;t receive a code?
      </StyledText>
      <View style={styles.buttonsWrapper}>
        <ResendOtpButton onPress={onResendOtpButtonPress} />
        <Button
          colorScheme="white"
          label="Try another method"
          variant="secondary"
          onPress={onAnotherMethodButtonPress}
        />
      </View>
    </View>
  );
};

const ResendOtpButton = ({ onPress }: ResendOtpButtonProps) => {
  const [countdown, setCountdown] = useState(0);
  const [isButtonLoading, setIsButtonLoading] = useState(false);

  const pressHandler = useCallback(
    async (isInitialCall = false) => {
      try {
        setIsButtonLoading(true);
        if (!isInitialCall) {
          await onPress();
        }
        setIsButtonLoading(false);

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
      } catch (error) {
        throw new Error(error);
      } finally {
        setIsButtonLoading(false);
      }
    },
    [onPress]
  );
  useEffect(() => {
    pressHandler(true);
  }, [pressHandler]);

  const buttonLabel =
    countdown === 0 ? 'Send another code' : `Send another code (${countdown}s)`;

  return (
    <Button
      colorScheme="yellow"
      isDisabled={countdown !== 0}
      isLoading={isButtonLoading}
      label={buttonLabel}
      variant="primary"
      onPress={pressHandler}
    />
  );
};

export default OtpFormButtons;
