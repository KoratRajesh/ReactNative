import { useEffect, useRef, useState } from 'react';
import { View } from 'react-native';
import Constants from 'expo-constants';
import auth from '@react-native-firebase/auth';

import { Condition } from '@components';
import { OtpForm } from '../OtpForm';
import { OtpFormButtons } from '../OtpFormButtons';
import { PhoneNumberForm } from '../PhoneNumberForm';
import { SocialLoginButtons } from '../SocialLoginButtons';

import { useAuth } from '@hooks';
import { useNumberLogin } from '../../hooks';

import { Logger } from '@utils';

import styles from './styles';

import { OtpFormWithAuthProps } from './types';

const COUNTRY_CODE = Constants.expoConfig.extra.countryCode;
const COUNTRY_NAME = Constants.expoConfig.extra.countryName;

const Form = () => {
  const { data, sendOtp, resetProcess, resendOtp, verifyOtp } = useNumberLogin({
    countryCode: COUNTRY_CODE,
  });

  const isNumberEntered = !!data.confirmation;

  return (
    <View style={styles.wrapper}>
      <View style={styles.wrapper}>
        <Condition
          fallback={<OtpFormWithAuth onOtpVerification={verifyOtp} />}
          isTrue={!isNumberEntered}
        >
          <PhoneNumberForm
            countryCode={`${COUNTRY_NAME}${COUNTRY_CODE}`}
            onSubmit={sendOtp}
          />
        </Condition>
      </View>

      <Condition fallback={<SocialLoginButtons />} isTrue={isNumberEntered}>
        <OtpFormButtons
          onAnotherMethodButtonPress={resetProcess}
          onResendOtpButtonPress={resendOtp}
        />
      </Condition>
    </View>
  );
};

const OtpFormWithAuth = ({ onOtpVerification }: OtpFormWithAuthProps) => {
  const [isSigningInFromBackground, setIsSigningInFromBackground] =
    useState<boolean>(false);
  const isSigningInManually = useRef(false);

  const signInUser = useAuth((auth) => auth.signIn);
  const signInUserWithOtp = async (otp: string) => {
    try {
      isSigningInManually.current = true;
      const user = await onOtpVerification(otp);
      await signInUser(user);
    } catch (error) {
      Logger.error({
        error: new Error('Failed to sign in with number', { cause: error }),
      });
    } finally {
      isSigningInManually.current = false;
    }
  };

  useEffect(() => {
    const unsubscribe = auth().onAuthStateChanged((user) => {
      if (user) {
        if (!isSigningInManually.current) {
          setIsSigningInFromBackground(true);
        }

        signInUser(user)
          .catch((error) => Logger.error({ error }))
          .finally(() => setIsSigningInFromBackground(false));
      }
    });

    return unsubscribe;
  }, [signInUser]);

  return (
    <OtpForm
      isSigningInFromBackground={isSigningInFromBackground}
      onSubmit={signInUserWithOtp}
    />
  );
};

export { Form };
