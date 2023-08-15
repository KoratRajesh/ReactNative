import { useEffect, useState } from 'react';
import { View } from 'react-native';
import Constants from 'expo-constants';
import * as Haptics from 'expo-haptics';

import OTPInput from '../OTPInput';
import ResendOTPField from '../ResendOTPField';
import { BaseButton } from '@components';

import { useOTPConfirmationValue } from '../../../../providers';
import { useAuth, useWelcomeApiQuery } from '@hooks';

import { Logger } from '@utils';

import styles from './styles';

import type { Props } from './types';
import { AnalyticsManager, EventEnum } from '@managers';
import { useIsFocused } from '@react-navigation/native';

const OTP_LENGTH: number = Constants.expoConfig?.extra?.otpLength;

const Form = ({ phoneNumber }: Props) => {
  const [otp, setOtp] = useState('');
  const { data: countryCode = '+91' } = useWelcomeApiQuery();
  const [signingInData, setSigningInData] = useState<{
    isSigningIn: boolean;
    errorMessage: string | null;
  }>({
    isSigningIn: false,
    errorMessage: null,
  });

  const listenToFirebaseAuthState = useAuth(
    (auth) => auth.listenToFirebaseAuthState
  );

  const signInWithUserDetails = useAuth((auth) => auth.signInWithUserDetails);

  const isFocused = useIsFocused();

  useEffect(() => {
    const unsubscribe = listenToFirebaseAuthState(async (user) => {
      if (user && isFocused && !signingInData.isSigningIn) {
        try {
          console.log('user', user);
          setSigningInData((oldData) => ({ ...oldData, isSigningIn: true }));

          // setSigningInData((oldData) => ({ ...oldData, isSigningIn: true }));
          await signInWithUserDetails(user);
        } catch (error) {
          console.log(error);
        }
      }
    });

    return () => {
      unsubscribe();
    };
  }, [
    isFocused,
    listenToFirebaseAuthState,
    signInWithUserDetails,
    signingInData,
  ]);
  const confirmationValue = useOTPConfirmationValue();
  const signInWithOTP = useAuth((auth) => auth.signInWithOtp);
  const verifyOTPAndSignIn = async () => {
    try {
      AnalyticsManager.logEvent({
        eventType: EventEnum.OTPScreen,
        eventName: 'Verify and Proceed Button',
      });
      if (confirmationValue && otp.length === OTP_LENGTH) {
        setSigningInData((oldData) => ({ ...oldData, isSigningIn: true }));

        await signInWithOTP(otp, confirmationValue);
      }
    } catch (error) {
      setSigningInData((oldData) => ({
        ...oldData,
        errorMessage: error.message,
      }));
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      Logger.error({
        error: new Error('Failed to sign-in with OTP', {
          cause: error,
        }),
      });
    } finally {
      setSigningInData((oldData) => ({ ...oldData, isSigningIn: false }));
    }
  };

  return (
    <View style={styles.wrapper}>
      <View style={styles.contentWrapper}>
        <OTPInput
          invalidFeedbackMessage={signingInData.errorMessage ?? undefined}
          isInvalid={!!signingInData.errorMessage}
          length={OTP_LENGTH}
          value={otp}
          onChangeText={setOtp}
          onSubmitEditing={verifyOTPAndSignIn}
        />
        <ResendOTPField countryCode={countryCode} phoneNumber={phoneNumber} />
      </View>
      <BaseButton
        isDisabled={otp.length !== OTP_LENGTH}
        isLoading={signingInData.isSigningIn}
        label="Verify & Proceed"
        size="lg"
        onPress={verifyOTPAndSignIn}
      />
    </View>
  );
};

export default Form;
