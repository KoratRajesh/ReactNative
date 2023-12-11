import { useEffect, useState } from 'react';
import { Platform, View } from 'react-native';
import Constants from 'expo-constants';
import * as Haptics from 'expo-haptics';

import OTPInput from '../OTPInput';
import ResendOTPField from '../ResendOTPField';
import { BaseButton } from '@components';

import { useAuth, useWelcomeApiQuery } from '@hooks';

import { Logger } from '@utils';

import styles from './styles';

import { useOTPConfirmationValue } from '../../../../providers';

import type { Props } from './types';
import { AnalyticsManager, EventEnum } from '@managers';
import { useIsFocused } from '@react-navigation/native';
import { useOtpVerify } from 'react-native-otp-verify';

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
  const confirmationValue = useOTPConfirmationValue();
  const {
    otp: autoOtp,
    stopListener,
    startListener,
  } = useOtpVerify({
    numberOfDigits: 6,
  });

  useEffect(() => {
    startListener();
    return () => stopListener();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const signInWithCustomOTP = useAuth((auth) => auth.signInWithCustomOTP);

  const signInWithFirebaseOtp = useAuth((auth) => auth.signInWithOtp);
  const verifyOTPAndSignIn = async (autoOtp?: string) => {
    try {
      AnalyticsManager.logEvent({
        eventType: EventEnum.OTPScreen,
        eventName: 'Verify and Proceed Button',
      });
      if (autoOtp?.length === OTP_LENGTH || otp.length === OTP_LENGTH) {
        setSigningInData((oldData) => ({ ...oldData, isSigningIn: true }));
        if (!confirmationValue) {
          await signInWithCustomOTP(
            autoOtp?.length === 6 ? autoOtp : otp,
            phoneNumber
          );
        } else {
          if (confirmationValue)
            await signInWithFirebaseOtp(otp, confirmationValue);
        }
      }
    } catch (error) {
      try {
        const errorMessage =
          JSON.parse(error.message).error.error_reason ??
          'Failed! Please try again';

        setSigningInData((oldData) => ({
          ...oldData,
          errorMessage,
        }));
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
        Logger.error({
          error: new Error('Failed to sign-in with OTP', {
            cause: error,
          }),
        });
      } catch (e) {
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
      }
    } finally {
      setSigningInData((oldData) => ({ ...oldData, isSigningIn: false }));
    }
  };

  useEffect(() => {
    if (autoOtp && Platform.OS === 'android') {
      setOtp(autoOtp);
      verifyOTPAndSignIn(autoOtp);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoOtp]);

  const listenToFirebaseAuthState = useAuth(
    (auth) => auth.listenToFirebaseAuthState
  );

  const signInWithUserDetails = useAuth((auth) => auth.signInWithUserDetails);

  const isFocused = useIsFocused();

  useEffect(() => {
    const unsubscribe = listenToFirebaseAuthState(async (user) => {
      console.log(user?.providerData);
      if (user && isFocused && !signingInData.isSigningIn) {
        try {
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

  return (
    <View style={styles.wrapper}>
      <View style={styles.contentWrapper}>
        <OTPInput
          invalidFeedbackMessage={signingInData.errorMessage ?? undefined}
          isInvalid={!!signingInData.errorMessage}
          length={OTP_LENGTH}
          value={otp}
          onChangeText={(val) => {
            setOtp(val);
            setSigningInData((oldData) => ({ ...oldData, errorMessage: null }));
          }}
          onSubmitEditing={() => {
            verifyOTPAndSignIn();
          }}
        />
        <ResendOTPField
          countryCode={countryCode}
          isFirebase={confirmationValue ? true : false}
          phoneNumber={phoneNumber}
        />
      </View>
      <BaseButton
        isDisabled={otp.length !== OTP_LENGTH || signingInData.isSigningIn}
        isLoading={signingInData.isSigningIn}
        label="Verify & Proceed"
        size="lg"
        onPress={verifyOTPAndSignIn}
      />
    </View>
  );
};

export default Form;
