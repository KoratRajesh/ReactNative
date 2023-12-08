import { useState } from 'react';
import { Platform, View } from 'react-native';

import { BaseButton, StyledText, TextField } from '@components';
import CountryCodeText from '../CountryCodeText';
import { useOTPConfirmationSetter } from '../../../../providers';
import { useAuth, useWelcomeApiQuery, useWelcomeApiMutation } from '@hooks';

import { getDeviceKey, Logger } from '@utils';

import styles from './styles';

import type { Props } from './types';

const NUMBER_LENGTH = 10;

const Form = ({ onSubmit }: Props) => {
  const [number, setNumber] = useState('');
  const { data: countryCode = '+91' } = useWelcomeApiQuery({});
  const [signingInData, setSigningInData] = useState<{
    isSavingNumber: boolean;
    errorMessage: string | null;
  }>({
    isSavingNumber: false,
    errorMessage: null,
  });
  const { mutate } = useWelcomeApiMutation({});
  const setOtpConfirmation = useOTPConfirmationSetter();
  const sendCustomOtp = useAuth((auth) => auth.sendCustomOtp);

  const sendFirebaseOtp = useAuth((auth) => auth.sendOtpForNumber);

  const saveNumber = async () => {
    const { deviceKey } = await getDeviceKey();

    mutate({
      phoneNumber: `+${countryCode}${number}`,
      deviceKey,
      platformName: Platform.OS,
    });
    if (onSubmit) {
      try {
        setSigningInData((oldData) => ({ ...oldData, isSavingNumber: true }));
        if (countryCode === '+91') {
          const result = await sendCustomOtp('+91' + number, 0);
          if (!result.data.send_otp_via_firebase) {
            setOtpConfirmation(null);
            onSubmit(number);
          } else if (result.data.send_otp_via_firebase) {
            const confirmation = await sendFirebaseOtp({
              number,
              countryCode: countryCode,
              isResendAttempt: false,
            });

            setOtpConfirmation(confirmation);
            onSubmit(number);
          }
        } else {
          const confirmation = await sendFirebaseOtp({
            number,
            countryCode: countryCode,
            isResendAttempt: false,
          });
          setOtpConfirmation(confirmation);
          onSubmit(number);
        }
      } catch (error) {
        try {
          const errorMessage =
            JSON.parse(error.message).error.error_reason ??
            'Failed! Please try again';

          setSigningInData((oldData) => ({
            ...oldData,
            errorMessage: errorMessage,
          }));
          Logger.error({
            error: new Error(
              `Failed to send OTP to number ${countryCode}-${number}`,
              {
                cause: error,
              }
            ),
          });
        } catch (e) {
          setSigningInData((oldData) => ({
            ...oldData,
            errorMessage: error.message,
          }));
          Logger.error({
            error: new Error(
              `Failed to send OTP to number ${countryCode}-${number}`,
              {
                cause: error,
              }
            ),
          });
        }
      } finally {
        setSigningInData((oldData) => ({ ...oldData, isSavingNumber: false }));
      }
    }
  };

  const removeSpecialCharactersAndNumbers = (string): string => {
    const regex = /[`~!@#$%^&*()_|+\-=?;:'", .<>{}[\]\\/]/gi;

    return string.replace(regex, '');
  };

  const inputChangeHandler = (newNumber: string) => {
    const cleanedNumber = removeSpecialCharactersAndNumbers(newNumber).replace(
      / /g,
      ''
    );

    const regex = /[`~!@#$%^&*()_|+\-=?;:'", .<>{}[\]\\/]/gi;
    if (regex.test(newNumber) && newNumber.length > 10)
      setNumber(cleanedNumber.slice(-10));
    else setNumber(cleanedNumber.substring(0, NUMBER_LENGTH));
    // setNumber(newNumber.replace(/ /g, '').slice(0, NUMBER_LENGTH));
    setSigningInData((oldData) => {
      if (oldData.errorMessage) {
        return {
          errorMessage: null,
          isSavingNumber: oldData.isSavingNumber,
        };
      }

      return oldData;
    });
  };

  return (
    <View style={styles.wrapper}>
      <View style={styles.contentWrapper}>
        <StyledText variant="h4">Log in or sign up</StyledText>
        <TextField
          dataDetectorTypes="phoneNumber"
          icon={<CountryCodeText />}
          invalidFeedbackText={signingInData.errorMessage ?? undefined}
          isInvalid={!!signingInData.errorMessage}
          keyboardType="phone-pad"
          placeholder="Enter mobile number"
          textContentType="telephoneNumber"
          value={number}
          variant="experimental"
          onChangeText={inputChangeHandler}
          onSubmitEditing={saveNumber}
        />
      </View>

      <BaseButton
        isLoading={signingInData.isSavingNumber}
        label="Continue"
        isDisabled={
          number.length !== NUMBER_LENGTH || signingInData.isSavingNumber
        }
        onPress={saveNumber}
      />
    </View>
  );
};

export default Form;
