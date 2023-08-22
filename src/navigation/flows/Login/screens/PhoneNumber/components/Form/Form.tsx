import { useState } from 'react';
import { Platform, View } from 'react-native';

import { BaseButton, StyledText, TextField } from '@components';
import CountryCodeText from '../CountryCodeText';

import { useOTPConfirmationSetter } from '../../../../providers';
import { useAuth, useWelcomeApiQuery } from '@hooks';

import { getDeviceKey, Logger } from '@utils';

import styles from './styles';

import type { Props } from './types';
import useWelcomeApiMutation from '@hooks/metaData/useWelcomeApiMutation';
import { keychainStorage, StorageKeys } from '@storage';
import Toast from 'react-native-toast-message';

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
  const sendOtp = useAuth((auth) => auth.sendOtpForNumber);

  const saveNumber = async () => {
    const isBlacklisted = await keychainStorage.getItemAsync(
      StorageKeys.IsBlacklisted
    );
    const { deviceKey } = await getDeviceKey();
    if (isBlacklisted) {
      Toast.show({
        type: 'warningToast',
        text1:
          'Due to suspicious activity, you have been disabled from using this app.',
      });
      return;
    }
    mutate({
      phoneNumber: `+${countryCode}${number}`,
      deviceKey,
      platformName: Platform.OS,
    });
    if (onSubmit) {
      try {
        setSigningInData((oldData) => ({ ...oldData, isSavingNumber: true }));
        const confirmation = await sendOtp({
          number,
          countryCode: countryCode,
          isResendAttempt: false,
        });
        setOtpConfirmation(confirmation);
        onSubmit(number);
      } catch (error) {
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
      } finally {
        setSigningInData((oldData) => ({ ...oldData, isSavingNumber: false }));
      }
    }
  };

  const inputChangeHandler = (newNumber: string) => {
    setNumber(newNumber.replace(/ /g, '').slice(0, NUMBER_LENGTH));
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
        isDisabled={number.length !== NUMBER_LENGTH}
        isLoading={signingInData.isSavingNumber}
        label="Continue"
        onPress={saveNumber}
      />
    </View>
  );
};

export default Form;
