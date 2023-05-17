import { useEffect, useState } from 'react';
import { Platform, View } from 'react-native';
import Constants from 'expo-constants';

import { Show } from '@components';
import OtpFormWithAuth from '../OtpFormWithAuth';
import OtpFormButtons from '../OtpFormButtons';
import PhoneNumberForm from '../PhoneNumberForm';
import SocialLoginButtons from '../SocialLoginButtons';
import * as Application from 'expo-application';

import { useNumberLogin } from '../../hooks';

import styles from './styles';

import type { FormProps } from './types';
import { useFetchCountryCodeMutation } from '@hooks';
import { countries } from './countries';
import { StorageKeys, keychainStorage } from '@storage';

const COUNTRY_CODE: string = Constants.expoConfig?.extra?.countryCode;
const COUNTRY_NAME: string = Constants.expoConfig?.extra?.countryName;
const DEVICE_KEY_ATTEMPTS = 5;

const Form = ({ currentScreen, setCurrentScreen }: FormProps) => {
  const [countryData, setCountryData] = useState({
    countryCode: COUNTRY_CODE,
    countryName: COUNTRY_NAME,
  });
  const { mutateAsync } = useFetchCountryCodeMutation();
  const {
    isNumberSubmitted,
    resendOtp,
    saveNumberAndSendOtp,
    verifyOtpAndSignIn,
  } = useNumberLogin({
    countryCode: countryData.countryCode,
  });
  useEffect(() => {
    if (isNumberSubmitted) {
      setCurrentScreen('OTP');
    }
  }, [isNumberSubmitted, setCurrentScreen]);
  useEffect(() => {
    const handleFetchCountryCode = async () => {
      console.log('uhhhh');
      try {
        let deviceKey = await keychainStorage.getItemAsync(
          StorageKeys.DeviceKey
        );

        /**
         * Try to obtain device key from respective platform. Retry is needed for iOS because
         * `getIosIdForVendorAsync` method may sometimes return null/nil, in which case wait and
         * call the method again later. This might happen when the device has been restarted
         * before the user has unlocked the device.
         */
        for (
          let attempt = 0;
          attempt < DEVICE_KEY_ATTEMPTS && !deviceKey;
          attempt++
        ) {
          if (!deviceKey) {
            if (Platform.OS === 'ios') {
              try {
                deviceKey = await Application.getIosIdForVendorAsync();
              } catch (error) {
                throw new Error('Failed to obtain iOS Vendor key', {
                  cause: error,
                });
              }
            } else {
              deviceKey = Application.androidId;
            }
          }
        }

        // Throw error if the device key couldn't be obtained after multiple attempts.
        if (!deviceKey) {
          throw new Error('Failed to obtain Android ID');
        }

        // Save the device key for future use.
        await keychainStorage.setItemAsync(StorageKeys.DeviceKey, deviceKey);
        const data = await mutateAsync({
          deviceKey: '',
          platform: Platform.OS,
        });

        // Assuming the data structure is { countryCode: string }
        const { countryCode } = data;

        setCountryData({ countryCode, countryName: countries[countryCode] });
      } catch (error) {
        // Handle error
      }
    };
    handleFetchCountryCode();
  }, [mutateAsync]);
  return (
    <View style={styles.wrapper}>
      <View style={styles.wrapper}>
        <Show
          fallback={<OtpFormWithAuth onOtpVerification={verifyOtpAndSignIn} />}
          when={currentScreen === 'PhoneNumber'}
        >
          <PhoneNumberForm
            countryCode={`${countryData.countryName}${countryData.countryCode}`}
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
