import { View } from 'react-native';

import { OtpForm } from '../OtpForm';
import { OtpFormButtons } from '../OtpFormButtons';
import { PhoneNumberForm } from '../PhoneNumberForm';
import { SocialLoginButtons } from '../SocialLoginButtons';

import { useAuth } from '@hooks';
import { useNumberLogin } from '../../hooks';

import styles from './styles';

// TODO: Change this to US country code.
const COUNTRY_CODE = '+91';
const COUNTRY_NAME = 'US';

const Form = () => {
  const { data, sendOtp, resetProcess, resendOtp, verifyOtp } = useNumberLogin({
    countryCode: COUNTRY_CODE,
  });

  const signInUser = useAuth((auth) => auth.signIn);
  const signInUserWithOtp = async (otp: string) => {
    try {
      const user = await verifyOtp(otp);
      await signInUser(user);
    } catch (error) {
      // TODO: Remove console statements.
      // TODO: Integrate with error logging service.
      console.error('Failed to sign in with number', error);
    }
  };

  const currentForm = data.confirmation ? (
    <>
      <View style={styles.wrapper}>
        <OtpForm onSubmit={signInUserWithOtp} />
      </View>
      <OtpFormButtons
        onAnotherMethodButtonPress={resetProcess}
        onResendOtpButtonPress={resendOtp}
      />
    </>
  ) : (
    <>
      <View style={styles.wrapper}>
        <PhoneNumberForm
          countryCode={`${COUNTRY_NAME}${COUNTRY_CODE}`}
          onSubmit={sendOtp}
        />
      </View>
      <SocialLoginButtons />
    </>
  );

  return <View style={styles.wrapper}>{currentForm}</View>;
};

export { Form };
