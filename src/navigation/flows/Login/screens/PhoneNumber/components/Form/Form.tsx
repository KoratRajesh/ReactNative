import { useState } from 'react';
import { Platform, Pressable, View } from 'react-native';

import { BaseButton, Show, StyledText, TextField } from '@components';
import CountryCodeText from '../CountryCodeText';
import { useOTPConfirmationSetter } from '../../../../providers';
import { useAuth, useWelcomeApiQuery, useWelcomeApiMutation } from '@hooks';

import { getDeviceKey, Logger } from '@utils';

import styles from './styles';

import type { Props } from './types';
import { colors } from '@foundation';
import { AnalyticsManager, EventEnum } from '@managers';

const NUMBER_LENGTH = 10;

const Form = ({ onSubmit }: Props) => {
  const [number, setNumber] = useState('');
  const { data } = useWelcomeApiQuery({});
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

  const saveNumber = async (phoneNumber?: string) => {
    const { deviceKey } = await getDeviceKey();
    console.log(phoneNumber, number);
    mutate({
      phoneNumber: `+${data?.countryCode ?? '+91'}${
        phoneNumber ? phoneNumber : number
      }`,
      deviceKey,
      platformName: Platform.OS,
    });
    if (onSubmit) {
      try {
        setSigningInData((oldData) => ({ ...oldData, isSavingNumber: true }));
        if (data?.countryCode ?? '+91' === '+91') {
          const result = await sendCustomOtp(
            '+91' + (phoneNumber ? phoneNumber : number),
            0
          );
          if (!result.data.send_otp_via_firebase) {
            setOtpConfirmation(null);
            onSubmit(phoneNumber ? phoneNumber : number);
          } else if (result.data.send_otp_via_firebase) {
            const confirmation = await sendFirebaseOtp({
              number: phoneNumber ? phoneNumber : number,
              countryCode: data?.countryCode ?? '+91',
              isResendAttempt: false,
            });

            setOtpConfirmation(confirmation);
            onSubmit(phoneNumber ? phoneNumber : number);
          }
        } else {
          const confirmation = await sendFirebaseOtp({
            number: phoneNumber ? phoneNumber : number,
            countryCode: data?.countryCode ?? '+91',
            isResendAttempt: false,
          });
          setOtpConfirmation(confirmation);
          onSubmit(phoneNumber ? phoneNumber : number);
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
              `Failed to send OTP to number ${data?.countryCode ?? '+91'}-${
                phoneNumber ? phoneNumber : number
              }`,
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
              `Failed to send OTP to number ${data?.countryCode ?? '+91'}-${
                phoneNumber ? phoneNumber : number
              }`,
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

  const signInWithGoogle = useAuth((auth) => auth.signInWithGoogle);
  const signInWithApple = useAuth((auth) => auth.signInWithApple);
  const signInUserWithGoogle = async () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.LoginScreen,
      eventName: 'Google Auto Login',
    });
    try {
      await signInWithGoogle();
    } catch (error) {
      AnalyticsManager.logEvent({
        eventType: EventEnum.Login,
        eventName: 'Firebase Auth Failed',
        properties: {
          error: error.toString(),
        },
      });
      Logger.error({
        error: new Error('Failed to sign in with Google', { cause: error }),
      });
    }
  };

  const signInUserWithApple = async () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.LoginScreen,
      eventName: 'Apple Login Button',
    });
    try {
      await signInWithApple();
    } catch (error) {
      AnalyticsManager.logEvent({
        eventType: EventEnum.Login,
        eventName: 'Firebase Auth Failed',
      });
      Logger.error({
        error: new Error('Failed to sign in with Apple', { cause: error }),
      });
    }
  };

  const autoPopulate = () => {
    switch (data?.providerMethod) {
      case 'firebase_google.com':
        signInUserWithGoogle();
        break;
      case 'firebase_custom_phone':
      case 'firebase_phone':
        console.log(data.providerMeta?.substring(3));
        setNumber(data.providerMeta?.substring(3) ?? '');
        saveNumber(data.providerMeta?.substring(3));

        break;
      case 'firebase_apple.com':
        signInUserWithApple();
    }
  };

  return (
    <View style={styles.wrapper}>
      <View style={styles.contentWrapper}>
        <Show when={!!data?.providerMeta}>
          <Pressable style={styles.loginInfoWrapper} onPress={autoPopulate}>
            <StyledText
              variant="b2-m"
              style={{
                color: colors.onyx,
              }}
            >
              {`Last Logged in using: `}
              <StyledText style={styles.textWrapper} variant="b2-m">
                {[
                  'firebase_google.com',
                  'firebase_custom_phone',
                  'firebase_phone',
                ].includes(data?.providerMethod ?? '')
                  ? data?.providerMeta
                  : 'Apple Login'}
              </StyledText>
            </StyledText>
          </Pressable>
        </Show>
        <StyledText variant="h4">Login or sign up</StyledText>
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
          onSubmitEditing={() => {
            saveNumber();
          }}
        />
      </View>

      <BaseButton
        isLoading={signingInData.isSavingNumber}
        label="Continue"
        isDisabled={
          number.length !== NUMBER_LENGTH || signingInData.isSavingNumber
        }
        onPress={() => {
          saveNumber();
        }}
      />
    </View>
  );
};

export default Form;
