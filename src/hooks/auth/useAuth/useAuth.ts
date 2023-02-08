import { Platform } from 'react-native';
import create from 'zustand';
import * as Application from 'expo-application';

import { keychainStorage, StorageKeys } from '@storage';
import { deleteUser, signIn, signOut } from '@api';

import { Auth } from './types';

const DEVICE_KEY_ATTEMPTS = 5;

const useAuth = create<Auth>((set, get) => ({
  token: null,
  deleteAccount: async (reason) => {
    const { token } = get();
    if (!token) {
      throw new Error('User not authenticated!');
    }

    await deleteUser({ authToken: token, reason });

    set({ token: null });
  },
  setToken: (token) => set({ token }),
  signIn: async (userDetails) => {
    if (!userDetails) {
      throw new Error('The argument `userDetails` is null or undefined');
    }

    let deviceKey = await keychainStorage.getItemAsync(StorageKeys.DeviceKey);

    /**
     * Try to obtain device key from respective platform. Retry is needed for iOS because
     * `getIosIdForVendorAsync` method may sometimes return nil, in which case wait and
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

    // Obtain user's ID token.
    const idToken = await userDetails.getIdToken();

    const { authToken, isOnboardingComplete } = await signIn({
      deviceKey,
      idToken,
      platform: Platform.OS,
      firebaseId: userDetails.uid,
      phoneNumber: userDetails.phoneNumber,
    });

    set({ token: authToken });

    return { isOnboardingComplete };
  },
  signOut: async () => {
    const { token } = get();
    if (!token) {
      throw new Error('User already logged out!');
    }

    await signOut({ authToken: token });

    set({ token: null });
  },
}));

export default useAuth;
