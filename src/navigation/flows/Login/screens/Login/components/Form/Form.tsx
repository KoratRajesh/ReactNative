import { useEffect, useRef, useState } from 'react';
import { View } from 'react-native';
import Constants from 'expo-constants';
import auth from '@react-native-firebase/auth';

import { Show } from '@components';
import OtpForm from '../OtpForm';
import OtpFormButtons from '../OtpFormButtons';
import PhoneNumberForm from '../PhoneNumberForm';
import SocialLoginButtons from '../SocialLoginButtons';

import { useAuth, useUpdateUserOnboardedStatus } from '@hooks';
import { useNumberLogin } from '../../hooks';

import { Logger } from '@utils';

import styles from './styles';

import { OtpFormWithAuthProps } from './types';

const COUNTRY_CODE: string = Constants.expoConfig?.extra?.countryCode;
const COUNTRY_NAME: string = Constants.expoConfig?.extra?.countryName;

const Form = () => {
  const { data, sendOtp, resetProcess, resendOtp, verifyOtp } = useNumberLogin({
    countryCode: COUNTRY_CODE,
  });

  const isNumberEntered = !!data.confirmation;

  return (
    <View style={styles.wrapper}>
      <View style={styles.wrapper}>
        <Show
          fallback={<OtpFormWithAuth onOtpVerification={verifyOtp} />}
          when={!isNumberEntered}
        >
          <PhoneNumberForm
            countryCode={`${COUNTRY_NAME}${COUNTRY_CODE}`}
            onSubmit={sendOtp}
          />
        </Show>
      </View>

      <Show fallback={<SocialLoginButtons />} when={isNumberEntered}>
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

  const signInUser = useAuth((auth) => auth.signIn);
  const updateOnboardingStatus = useUpdateUserOnboardedStatus();

  const signInUserWithOtp = async (otp: string) => {
    try {
      isSigningInManually.current = true;
      const userData = await onOtpVerification(otp);

      const { isOnboardingComplete } = await signInUser(userData);
      updateOnboardingStatus(isOnboardingComplete);
    } catch (error) {
      Logger.error({
        error: new Error('Failed to sign in with number', { cause: error }),
      });
    } finally {
      isSigningInManually.current = false;
    }
  };

  useEffect(() => {
    // TODO: Move this inside an auth layer/manager.
    const unsubscribe = auth().onAuthStateChanged((user) => {
      if (user) {
        if (!isSigningInManually.current) {
          setIsSigningInFromBackground(true);
        }

        signInUser(user)
          .then(({ isOnboardingComplete }) => {
            updateOnboardingStatus(isOnboardingComplete);
          })
          .catch((error) => Logger.error({ error }))
          .finally(() => setIsSigningInFromBackground(false));
      }
    });

    return unsubscribe;
  }, [signInUser, updateOnboardingStatus]);

  return (
    <OtpForm
      isSigningInFromBackground={isSigningInFromBackground}
      onSubmit={signInUserWithOtp}
    />
  );
};

export default Form;
