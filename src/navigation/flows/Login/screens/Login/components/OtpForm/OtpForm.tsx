import { useState, useEffect } from 'react';
import Constants from 'expo-constants';

import { Button, DogeContainer } from '@components';
import OtpInput from '../OtpInput';

import { Logger } from '@utils';

import styles from './styles';

import type { Props } from './types';
import { Keyboard } from 'react-native';

const OTP_LENGTH: number = Constants.expoConfig?.extra?.otpLength;

const OtpForm = ({ isSigningInFromBackground = false, onSubmit }: Props) => {
  const [otp, setOtp] = useState('');
  const [isInvalid, setIsInvalid] = useState(false);
  const [isButtonLoading, setIsButtonLoading] = useState(false);
  const [invalidFeedbackText, setInvalidFeedbackText] =
    useState('Wrong OTP entered');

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
      setIsInvalid(true);
      setInvalidFeedbackText(error.message.split(': ')[1]);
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
  useEffect(() => {
    if (otp.length === 6) {
      Keyboard.dismiss();
    }
  }, [otp]);

  return (
    <DogeContainer message={dogeMessage} style={styles.dogeContainer}>
      <OtpInput
        invalidFeedbackText={invalidFeedbackText}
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
    </DogeContainer>
  );
};

export default OtpForm;
