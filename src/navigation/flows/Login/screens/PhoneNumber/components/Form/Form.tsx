import { useState } from 'react';
import { View } from 'react-native';

import { Experimental_Button, StyledText, TextField } from '@components';
import CountryCodeText from '../CountryCodeText';

import { useOTPConfirmationSetter } from '../../../../providers';
import { useAuth, useCountryCodeQuery } from '@hooks';

import styles from './styles';

import type { Props } from './types';

const NUMBER_LENGTH = 10;

const Form = ({ onSubmit }: Props) => {
  const [number, setNumber] = useState('');
  const [isSavingNumber, setIsSavingNumber] = useState(false);
  const { data: countryCode = '' } = useCountryCodeQuery({
    notifyOnChangeProps: ['data'],
  });

  const setOtpConfirmation = useOTPConfirmationSetter();
  const sendOtp = useAuth((auth) => auth.sendOtpForNumber);

  const saveNumber = async () => {
    if (onSubmit) {
      try {
        setIsSavingNumber(true);
        const confirmation = await sendOtp({
          number,
          countryCode,
          isResendAttempt: false,
        });
        setOtpConfirmation(confirmation);
        onSubmit(number);
      } finally {
        setIsSavingNumber(false);
      }
    }
  };

  return (
    <View style={styles.wrapper}>
      <View style={styles.contentWrapper}>
        <StyledText variant="h4">Log in or sign up</StyledText>
        <TextField
          dataDetectorTypes="phoneNumber"
          icon={<CountryCodeText />}
          keyboardType="phone-pad"
          maxLength={NUMBER_LENGTH}
          placeholder="Enter mobile number"
          textContentType="telephoneNumber"
          variant="experimental"
          onChangeText={setNumber}
          onSubmitEditing={saveNumber}
        />
      </View>

      <Experimental_Button
        isDisabled={number.length !== NUMBER_LENGTH}
        isLoading={isSavingNumber}
        label="Continue"
        onPress={saveNumber}
      />
    </View>
  );
};

export default Form;
