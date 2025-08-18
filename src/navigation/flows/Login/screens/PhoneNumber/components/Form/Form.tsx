import { AnalyticsManager, EventEnum } from '@managers';
import { Logger, getDeviceKey } from '@utils';
import { LoginFormRef, PhoneNumberNavProp } from '../../types';
import { Platform, Pressable, View } from 'react-native';
import { PrimaryButton, Show, StyledText, TextField } from '@components';
import { forwardRef, useCallback, useImperativeHandle, useState } from 'react';
import {
  signInFirebaseWithApple,
  signInFirebaseWithGoogle,
} from '@hooks/auth/useAuth/utils';
import {
  useAuth,
  useFetchConnectedAccounts,
  useSendOtpMutation,
  useWelcomeApiMutation,
  useWelcomeApiQuery,
} from '@hooks';

import CountryCodeText from '../CountryCodeText';
import type { Props } from './types';
import { colors } from '@foundation';
import remoteConfig from '@react-native-firebase/remote-config';
import styles from './styles';
import { useNavigation } from '@react-navigation/native';
import { useOTPConfirmationSetter } from '../../../../providers';

const NUMBER_LENGTH = 10;

const Form = forwardRef<LoginFormRef, Props>(
  ({ onSubmit, navigateToConnectedAccounts }, ref) => {
    const [number, setNumber] = useState('');
    const { data } = useWelcomeApiQuery({});
    const navigation = useNavigation<PhoneNumberNavProp>();

    const [signingInData, setSigningInData] = useState<{
      isSavingNumber: boolean;
      errorMessage: string | null;
    }>({
      isSavingNumber: false,
      errorMessage: null,
    });
    const [isLoading, setIsLoading] = useState(false);
    const { mutate } = useWelcomeApiMutation({
      onSuccess: () => {
        setIsLoading(false);
      },
    });
    const { mutate: fetchConnectedAccounts } = useFetchConnectedAccounts({
      onMutate: () => setIsLoading(true),
      onSuccess: (connectedData) => {
        const hasUnderageDetails = !!connectedData.oldUnderageAccountDetails;
        if (
          hasUnderageDetails &&
          connectedData.oldUnderageAccountDetails.isOldUnderageAccount
        ) {
          navigation.navigate('UnderAgeBlocker', {
            dobTs: connectedData.oldUnderageAccountDetails.previousDataTs,
            userId: connectedData.oldUnderageAccountDetails.oldUserId,
          });
          return;
        }

        if (connectedData.profiles.length > 0) {
          setIsLoading(false);
          navigateToConnectedAccounts(connectedData.profiles, number);
        } else {
          saveNumber();
        }
      },
    });
    const setOtpConfirmation = useOTPConfirmationSetter();

    const { mutateAsync } = useSendOtpMutation({});
    const sendFirebaseOtp = useAuth((auth) => auth.sendOtpForNumber);

    const saveNumber = useCallback(
      async (phoneNumber?: string) => {
        const { deviceKey } = await getDeviceKey();
        // const providerMeta = `+${data?.countryCode ?? '+91'}${
        //   phoneNumber ? phoneNumber : number
        // }`;
        mutate({
          // phoneNumber: providerMeta,
          deviceKey,
          platformName: Platform.OS,
        });
        if (onSubmit) {
          try {
            setSigningInData((oldData) => ({
              ...oldData,
              isSavingNumber: true,
            }));
            if (data?.countryCode ?? '+91' === '+91') {
              const result = await mutateAsync({
                phoneNumber: '+91' + (phoneNumber ? phoneNumber : number),
                attempt: 0,
              });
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
                  }`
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
                  }`
                ),
              });
            }
          } finally {
            setSigningInData((oldData) => ({
              ...oldData,
              isSavingNumber: false,
            }));
          }
        }
      },
      [
        data?.countryCode,
        mutate,
        mutateAsync,
        number,
        onSubmit,
        sendFirebaseOtp,
        setOtpConfirmation,
      ]
    );

    const onFetchConnectedAccounts = async (phoneNumber?: string) => {
      let isBlockerFlowEnabled = true;
      try {
        isBlockerFlowEnabled = remoteConfig().getBoolean(
          'is_connected_account_blocker_enabled'
        );
      } catch (error) {
        isBlockerFlowEnabled = true;
      }

      if (isBlockerFlowEnabled) {
        const providerMeta = `${data?.countryCode ?? '+91'}${
          phoneNumber ? phoneNumber : number
        }`;
        await fetchConnectedAccounts({
          provider_meta: providerMeta,
          is_apple_login: false,
        });
      } else {
        saveNumber();
      }
    };

    const removeSpecialCharactersAndNumbers = (string): string => {
      const regex = /[`~!@#$%^&*()_|+\-=?;:'", .<>{}[\]\\/]/gi;

      return string.replace(regex, '');
    };

    const inputChangeHandler = (newNumber: string) => {
      const cleanedNumber = removeSpecialCharactersAndNumbers(
        newNumber
      ).replace(/ /g, '');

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
      const userDetails = await signInFirebaseWithGoogle();
      AnalyticsManager.logEvent({
        eventType: EventEnum.LoginScreen,
        eventName: 'Google Auto Login',
      });
      try {
        await signInWithGoogle(userDetails);
      } catch (error) {
        AnalyticsManager.logEvent({
          eventType: EventEnum.Login,
          eventName: 'Firebase Auth Failed',
          properties: {
            error: error.toString(),
          },
        });
        Logger.error({
          error: new Error('Failed to sign in with Google'),
        });
      }
    };

    const signInUserWithApple = async () => {
      const userDetails = await signInFirebaseWithApple();
      AnalyticsManager.logEvent({
        eventType: EventEnum.LoginScreen,
        eventName: 'Apple Login Button',
      });
      try {
        await signInWithApple(userDetails);
      } catch (error) {
        AnalyticsManager.logEvent({
          eventType: EventEnum.Login,
          eventName: 'Firebase Auth Failed',
        });
        Logger.error({
          error: new Error('Failed to sign in with Apple'),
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
          setNumber(data.providerMeta?.substring(3) ?? '');
          onFetchConnectedAccounts(data.providerMeta?.substring(3));

          break;
        case 'firebase_apple.com':
          signInUserWithApple();
      }
    };

    useImperativeHandle(
      ref,
      () => {
        return {
          saveNumber: saveNumber,
        };
      },
      [saveNumber]
    );

    return (
      <View style={styles.wrapper}>
        <View style={styles.contentWrapper}>
          <Show when={!!data?.providerMeta}>
            <Pressable style={styles.loginInfoWrapper} onPress={autoPopulate}>
              <StyledText
                variant="b2-m"
                style={{
                  color: colors.typography.onyx,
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
          <StyledText variant="h4">Login or Sign up</StyledText>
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
              onFetchConnectedAccounts();
            }}
          />
        </View>

        <PrimaryButton
          isLoading={signingInData.isSavingNumber || isLoading}
          label="Continue"
          isDisabled={
            number.length !== NUMBER_LENGTH ||
            signingInData.isSavingNumber ||
            isLoading
          }
          onPress={() => {
            onFetchConnectedAccounts();
          }}
        />
      </View>
    );
  }
);

export default Form;
