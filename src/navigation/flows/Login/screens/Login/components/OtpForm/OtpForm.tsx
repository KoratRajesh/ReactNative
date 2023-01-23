import { useState } from 'react';
import Constants from 'expo-constants';

import { Button, DogeContainer, Stack } from '@components';
import OtpInput from '../OtpInput';

import { Logger } from '@utils';

import { dimensions } from '@foundation';
import styles from './styles';

import { Props } from './types';

const OTP_LENGTH: number = Constants.expoConfig?.extra?.otpLength;

const OtpForm = ({ isSigningInFromBackground = false, onSubmit }: Props) => {
  const [otp, setOtp] = useState('');
  const [isInvalid, setIsInvalid] = useState(false);
  const [isButtonLoading, setIsButtonLoading] = useState(false);

  const updateOtp = (inputOtp: string) => {
    setIsInvalid(false);
    setOtp(inputOtp);
  };

  const submitOtp = async () => {
    try {
      if (otp.length < OTP_LENGTH) {
        setIsInvalid(true);
      }

      if (onSubmit) {
        setIsButtonLoading(true);
        await onSubmit(otp);
      }
    } catch (error) {
      Logger.error({
        error: new Error('Failed to sign in with OTP', { cause: error }),
      });
    } finally {
      setIsButtonLoading(false);
    }
  };

  let dogeMessage = isInvalid
    ? 'Uh-oh! looks like the code you entered is wrong'
    : 'Please enter the code we sent on your number';
  if (isSigningInFromBackground) {
    dogeMessage = "We automatically got the code for you and you're all set!";
  }

  return (
    <DogeContainer message={dogeMessage} style={styles.dogeContainer}>
      <Stack gap={dimensions[7]}>
        <OtpInput
          isInvalid={isInvalid}
          length={OTP_LENGTH}
          value={otp}
          onChangeText={updateOtp}
          onSubmitEditing={submitOtp}
        />
        <Button
          colorScheme="purple"
          isDisabled={otp.length !== OTP_LENGTH}
          isLoading={isButtonLoading || isSigningInFromBackground}
          label="Next"
          variant="primary"
          onPress={submitOtp}
        />
      </Stack>
    </DogeContainer>
  );
};

export default OtpForm;
