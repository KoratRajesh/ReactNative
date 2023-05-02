import { useEffect, useRef, useState } from 'react';
import { View } from 'react-native';
import Constants from 'expo-constants';
import { shallow } from 'zustand/shallow';

import { Show } from '@components';
import OtpForm from '../OtpForm';
import OtpFormButtons from '../OtpFormButtons';
import PhoneNumberForm from '../PhoneNumberForm';
import SocialLoginButtons from '../SocialLoginButtons';

import { useAuth, useUpdateUserOnboardedStatus } from '@hooks';
import { useNumberLogin } from '../../hooks';

import { Logger } from '@utils';

import styles from './styles';

import type { FormProps, OtpFormWithAuthProps } from './types';

const COUNTRY_CODE: string = Constants.expoConfig?.extra?.countryCode;
const COUNTRY_NAME: string = Constants.expoConfig?.extra?.countryName;

const Form = ({ currentScreen, setCurrentScreen }: FormProps) => {
  const {
    isNumberSubmitted,
    resendOtp,
    resetProcess,
    saveNumberAndSendOtp,
    verifyOtpAndSignIn,
  } = useNumberLogin({
    countryCode: COUNTRY_CODE,
  });
  useEffect(() => {
    if (isNumberSubmitted) {
      setCurrentScreen('OTP');
    }
  }, [isNumberSubmitted, setCurrentScreen]);
  return (
    <View style={styles.wrapper}>
      <View style={styles.wrapper}>
        <Show
          fallback={<OtpFormWithAuth onOtpVerification={verifyOtpAndSignIn} />}
          when={currentScreen === 'PhoneNumber'}
        >
          <PhoneNumberForm
            countryCode={`${COUNTRY_NAME}${COUNTRY_CODE}`}
            onSubmit={saveNumberAndSendOtp}
          />
        </Show>
      </View>

      <Show fallback={<SocialLoginButtons />} when={currentScreen === 'OTP'}>
        <OtpFormButtons
          onAnotherMethodButtonPress={resetProcess}
          onResendOtpButtonPress={resendOtp}
        />
      </Show>
    </View>
  );
};

const OtpFormWithAuth = ({ onOtpVerification }: OtpFormWithAuthProps) => {
  const [isSigningInFromBackground, setIsSigningInFromBackground] =
    useState<boolean>(false);
  const isSigningInManually = useRef(false);

  const updateOnboardingStatus = useUpdateUserOnboardedStatus();
  const { signInWithUserDetails, listenToFirebaseAuthState } = useAuth(
    (auth) => ({
      signInWithUserDetails: auth.signInWithUserDetails,
      listenToFirebaseAuthState: auth.listenToFirebaseAuthState,
    }),
    shallow
  );

  const signInUserWithOtp = async (otp: string) => {
    try {
      isSigningInManually.current = true;
      const { isOnboardingComplete } = await onOtpVerification(otp);
      updateOnboardingStatus(isOnboardingComplete);
    } catch (error) {
      Logger.error({
        error: new Error('Failed to sign in with number', { cause: error }),
      });
      throw new Error(error);
    } finally {
      isSigningInManually.current = false;
    }
  };

  useEffect(() => {
    const unsubscribe = listenToFirebaseAuthState((userDetails) => {
      if (userDetails) {
        if (!isSigningInManually.current) {
          setIsSigningInFromBackground(true);
        }

        signInWithUserDetails(userDetails)
          .then(({ isOnboardingComplete }) => {
            updateOnboardingStatus(isOnboardingComplete);
          })
          .catch((error) => Logger.error({ error }))
          .finally(() => setIsSigningInFromBackground(false));
      }
    });

    return unsubscribe;
  }, [
    updateOnboardingStatus,
    listenToFirebaseAuthState,
    signInWithUserDetails,
  ]);

  return (
    <OtpForm
      isSigningInFromBackground={isSigningInFromBackground}
      onSubmit={signInUserWithOtp}
    />
  );
};

export default Form;
