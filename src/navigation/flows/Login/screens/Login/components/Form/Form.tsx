import { View } from 'react-native';

import { Show } from '@components';
import OtpFormWithAuth from '../OtpFormWithAuth';
import OtpFormButtons from '../OtpFormButtons';
import PhoneNumberForm from '../PhoneNumberForm';
import SocialLoginButtons from '../SocialLoginButtons';

import { useNumberLogin } from '../../hooks';
import { useCountryCodeQuery } from '@hooks';

import styles from './styles';
import { FormProps } from './types';
import { useEffect } from 'react';

const Form = ({ currentScreen, setCurrentScreen }: FormProps) => {
  const { data: countryCode = '' } = useCountryCodeQuery();
  const {
    isNumberSubmitted,
    resendOtp,
    saveNumberAndSendOtp,
    verifyOtpAndSignIn,
    resetProcess,
  } = useNumberLogin({ countryCode });

  useEffect(() => {
    if (isNumberSubmitted) {
      setCurrentScreen('OTP');
    }
  }, [isNumberSubmitted, setCurrentScreen]);

  const onAnotherMethodButtonPress = () => {
    setCurrentScreen('PhoneNumber');
    resetProcess();
  };

  return (
    <View style={styles.wrapper}>
      <View style={styles.wrapper}>
        <Show
          fallback={<OtpFormWithAuth onOtpVerification={verifyOtpAndSignIn} />}
          when={currentScreen === 'PhoneNumber'}
        >
          <PhoneNumberForm
            countryCode={countryCode}
            onSubmit={saveNumberAndSendOtp}
          />
        </Show>
      </View>

      <Show fallback={<SocialLoginButtons />} when={isNumberSubmitted}>
        <OtpFormButtons
          onAnotherMethodButtonPress={onAnotherMethodButtonPress}
          onResendOtpButtonPress={resendOtp}
        />
      </Show>
    </View>
  );
};

export default Form;
