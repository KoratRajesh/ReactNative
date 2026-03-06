import * as Haptics from 'expo-haptics';

import { AnalyticsManager, EventEnum } from '@managers';
import { Platform, View } from 'react-native';
import {
  useAuth,
  useSignInWithCustomOTPMutation,
  useWelcomeApiQuery,
} from '@hooks';
import { useEffect, useRef, useState } from 'react';

import { PrimaryButton } from '@components';
import Constants from 'expo-constants';
import { Logger } from '@utils';
import OTPInput from '../OTPInput';
import type { Props } from './types';
import ResendOTPField from '../ResendOTPField';
import styles from './styles';
import { useIsFocused } from '@react-navigation/native';
import { useOTPConfirmationValue } from '../../../../providers';
import { useOtpVerify } from 'react-native-otp-verify';

const OTP_LENGTH: number = Constants.expoConfig?.extra?.otpLength;

const Form = ({ phoneNumber }: Props) => {
  const [otp, setOtp] = useState('');
  const { data } = useWelcomeApiQuery();
  const [signingInData, setSigningInData] = useState<{
    isSigningIn: boolean;
    errorMessage: string | null;
  }>({
    isSigningIn: false,
    errorMessage: null,
  });
  // Ref to track signing-in state without causing effect re-subscriptions
  const isSigningInRef = useRef(false);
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

  const { mutateAsync } = useSignInWithCustomOTPMutation({});
  const signInWithFirebaseOtp = useAuth((auth) => auth.signInWithOtp);
  const verifyOTPAndSignIn = async (autoOtp?: string) => {
    try {
      AnalyticsManager.logEvent({
        eventType: EventEnum.OTPScreen,
        eventName: 'Verify and Proceed Button',
      });
      if (autoOtp?.length === OTP_LENGTH || otp.length === OTP_LENGTH) {
        isSigningInRef.current = true;
        setSigningInData((oldData) => ({ ...oldData, isSigningIn: true }));
        if (!confirmationValue) {
          await mutateAsync({
            otp: autoOtp?.length === 6 ? autoOtp : otp,
            phoneNumber,
          });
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
          error: new Error('Failed to sign-in with OTP'),
        });
      } catch (e) {
        setSigningInData((oldData) => ({
          ...oldData,
          errorMessage: error.message,
        }));
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
        Logger.error({
          error: new Error('Failed to sign-in with OTP'),
        });
      }
    } finally {
      isSigningInRef.current = false;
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
      // Use ref instead of signingInData state to avoid stale closures and
      // prevent the effect from resubscribing every time isSigningIn changes.
      if (user && isFocused && !isSigningInRef.current) {
        try {
          isSigningInRef.current = true;
          setSigningInData((oldData) => ({ ...oldData, isSigningIn: true }));
          await signInWithUserDetails(user);
        } catch (error) {
          console.log(error);
        } finally {
          // Always reset so the button never stays permanently disabled
          isSigningInRef.current = false;
          setSigningInData((oldData) => ({ ...oldData, isSigningIn: false }));
        }
      }
    });

    return () => {
      unsubscribe();
    };
  }, [isFocused, listenToFirebaseAuthState, signInWithUserDetails]);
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
          countryCode={data?.countryCode ?? '+91'}
          isFirebase={confirmationValue ? true : false}
          phoneNumber={phoneNumber}
        />
      </View>
      <PrimaryButton
        isDisabled={otp.length !== OTP_LENGTH || signingInData.isSigningIn}
        isLoading={signingInData.isSigningIn}
        label="Verify & Proceed"
        onPress={verifyOTPAndSignIn}
      />
    </View>
  );
};

export default Form;
