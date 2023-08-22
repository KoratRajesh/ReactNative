import { Platform } from 'react-native';
import * as Application from 'expo-application';

import { keychainStorage, StorageKeys } from '@storage';

const KEY_RETRIEVAL_ATTEMPTS = 5;

const getDeviceKey = async () => {
  let isNewUser;
  let deviceKey;
  try {
    deviceKey = await keychainStorage.getItemAsync(StorageKeys.DeviceKey);
    if (!deviceKey) {
      isNewUser = true;
    } else {
      isNewUser = false;
    }
    /**
     * Try to obtain device key from respective platform. Retry is needed for iOS because
     * `getIosIdForVendorAsync` method may sometimes return null/nil, in which case wait and
     * call the method again later. This might happen when the device has been restarted
     * before the user has unlocked the device.
     */
    for (
      let attempt = 0;
      attempt < KEY_RETRIEVAL_ATTEMPTS && !deviceKey;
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
  } catch (error) {
    for (
      let attempt = 0;
      attempt < KEY_RETRIEVAL_ATTEMPTS && !deviceKey;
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
  }

  // Throw error if the device key couldn't be obtained after multiple attempts.
  if (!deviceKey) {
    throw new Error('Failed to obtain Android ID');
  }

  // Save the device key for future use.
  await keychainStorage.setItemAsync(StorageKeys.DeviceKey, deviceKey);

  return { deviceKey, isNewUser: isNewUser };
};

export default getDeviceKey;
