import { useState } from 'react';
import { View } from 'react-native';

import { OtpForm } from '../OtpForm';
import { OtpFormButtons } from '../OtpFormButtons';
import { PhoneNumberForm } from '../PhoneNumberForm';
import { SocialLoginButtons } from '../SocialLoginButtons';

import styles from './styles';

const Form = () => {
  const [isOnOtpStep, setIsOnOtpStep] = useState(false);

  const saveNumberAndProceed = (number: string) => {
    setIsOnOtpStep(true);

    // TODO: Register number to backend and trigger OTP.
    // TODO: Get rid of console statements.
    console.log(number);
  };

  const verifyOtpAndProceed = (otp: string) => {
    // TODO: Verify OTP from backend and mark form as completed.
    // TODO: Get rid of console statements.
    console.log(otp);
  };

  const resetProcess = () => setIsOnOtpStep(false);
  const resendOtp = () => {
    // TODO: Implement method.
  };

  const currentForm = isOnOtpStep ? (
    <>
      <View style={styles.wrapper}>
        <OtpForm onSubmit={verifyOtpAndProceed} />
      </View>
      <OtpFormButtons
        onAnotherMethodButtonPress={resetProcess}
        onResendOtpButtonPress={resendOtp}
      />
    </>
  ) : (
    <>
      <View style={styles.wrapper}>
        <PhoneNumberForm onSubmit={saveNumberAndProceed} />
      </View>
      <SocialLoginButtons />
    </>
  );

  return <View style={styles.wrapper}>{currentForm}</View>;
};

export { Form };
