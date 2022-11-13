import { useState } from 'react';

import { Button, DogeContainer, Stack } from '@components';
import { OtpInput } from '../OtpInput';

import { dimensions } from '@foundation';
import styles from './styles';

import { Props } from './types';

const OTP_LENGTH = 6;

const OtpForm = ({ onSubmit }: Props) => {
  const [otp, setOtp] = useState('');
  const [isInvalid, setIsInvalid] = useState(false);

  const updateOtp = (inputOtp: string) => {
    setIsInvalid(false);
    setOtp(inputOtp);
  };

  const saveOtp = () => {
    if (otp.length < OTP_LENGTH) {
      setIsInvalid(true);
    }

    if (onSubmit) {
      onSubmit(otp);
    }
  };

  const dogeMessage = isInvalid
    ? 'Uh-oh! looks like the code you entered is wrong'
    : 'Please enter the code we sent on your number';

  return (
    <DogeContainer message={dogeMessage} style={styles.dogeContainer}>
      <Stack gap={dimensions[7]}>
        <OtpInput
          isInvalid={isInvalid}
          length={OTP_LENGTH}
          value={otp}
          onChangeText={updateOtp}
        />
        <Button
          colorScheme="purple"
          isDisabled={otp.length !== OTP_LENGTH}
          label="Next"
          variant="primary"
          onPress={saveOtp}
        />
      </Stack>
    </DogeContainer>
  );
};

export { OtpForm };
