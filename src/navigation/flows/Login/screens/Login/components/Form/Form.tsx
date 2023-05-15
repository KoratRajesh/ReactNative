import { useEffect } from 'react';
import { View } from 'react-native';
import Constants from 'expo-constants';

import { Show } from '@components';
import OtpFormWithAuth from '../OtpFormWithAuth';
import OtpFormButtons from '../OtpFormButtons';
import PhoneNumberForm from '../PhoneNumberForm';
import SocialLoginButtons from '../SocialLoginButtons';

import { useNumberLogin } from '../../hooks';

import styles from './styles';

import type { FormProps } from './types';

const COUNTRY_CODE: string = Constants.expoConfig?.extra?.countryCode;
const COUNTRY_NAME: string = Constants.expoConfig?.extra?.countryName;

const Form = ({ currentScreen, setCurrentScreen }: FormProps) => {
  const {
    isNumberSubmitted,
    resendOtp,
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
          onAnotherMethodButtonPress={() => setCurrentScreen('PhoneNumber')}
          onResendOtpButtonPress={resendOtp}
        />
      </Show>
    </View>
  );
};

export default Form;
