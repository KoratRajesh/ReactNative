import { useState, useRef } from 'react';
import { TextInput } from 'react-native';
import Constants from 'expo-constants';

import { Button, DogeContainer } from '@components';
import OtpInput from '../OtpInput';

import { Logger } from '@utils';

import styles from './styles';

import type { Props } from './types';

const OTP_LENGTH: number = Constants.expoConfig?.extra?.otpLength;

const OtpForm = ({ isSigningInFromBackground = false, onSubmit }: Props) => {
  const [isButtonLoading, setIsButtonLoading] = useState(false);
  const [otpData, setOtpData] = useState({
    otp: '',
    isInvalid: false,
    invalidMessage: '',
  });

  const inputRef = useRef<TextInput>(null);
  const updateOtp = (inputOtp: string) => {
    setOtpData({
      otp: inputOtp,
      isInvalid: false,
      invalidMessage: '',
    });

    if (inputOtp.length === OTP_LENGTH) {
      inputRef.current?.blur();
    }
  };

  const submitOtp = async () => {
    try {
      if (otpData.otp.length < OTP_LENGTH) {
        setOtpData((data) => {
          return {
            ...data,
            isInvalid: true,
            invalidMessage: `OTP must be ${OTP_LENGTH} characters long`,
          };
        });
        return;
      }

      if (onSubmit) {
        setIsButtonLoading(true);
        await onSubmit(otpData.otp);
      }
    } catch (error) {
      setOtpData((data) => {
        return {
          ...data,
          isInvalid: true,
          // message: error.code ?? 'Wrong OTP entered',
          message: 'Wrong OTP entered',
        };
      });

      Logger.error({
        error: new Error('Failed to sign in with OTP', { cause: error }),
      });
    } finally {
      setIsButtonLoading(false);
    }
  };

  let dogeMessage = otpData.isInvalid
    ? 'Uh-oh! looks like the code you entered is wrong'
    : 'Please enter the code we sent on your number';
  if (isSigningInFromBackground) {
    dogeMessage = "We automatically got the code for you and you're all set!";
  }

  return (
    <DogeContainer message={dogeMessage} style={styles.dogeContainer}>
      <OtpInput
        ref={inputRef}
        invalidFeedbackText={otpData.invalidMessage}
        isInvalid={otpData.isInvalid}
        length={OTP_LENGTH}
        value={otpData.otp}
        onChangeText={updateOtp}
        onSubmitEditing={submitOtp}
      />
      <Button
        colorScheme="purple"
        isDisabled={otpData.otp.length !== OTP_LENGTH}
        isLoading={isButtonLoading || isSigningInFromBackground}
        label="Next"
        variant="primary"
        onPress={submitOtp}
      />
    </DogeContainer>
  );
};

export default OtpForm;
