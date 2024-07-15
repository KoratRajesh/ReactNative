import { create } from 'zustand';
import auth, { FirebaseAuthTypes } from '@react-native-firebase/auth';

import { signInToServer, signInWithCustomToken } from './utils';
import {
  deleteAccount,
  getUserProfile,
  sendOtp,
  signOut,
  verifyOtp,
} from '@api';
import { primitiveStorage, StorageKeys } from '@storage';
import crashlytics from '@react-native-firebase/crashlytics';
import { Auth } from './types';
import { GoogleSignin } from '@react-native-google-signin/google-signin';
import { AnalyticsManager, EventEnum } from '@managers';
import { getDeviceKey, Logger } from '@utils';
import Toast from 'react-native-toast-message';
import { queryClient } from '@providers';
import { UserProfile } from '@types';
import { logMessage, ERROR } from '@embrace-io/react-native';

const token_static = `eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJpYXQiOjE3MjEwMzgyODgsImV4cCI6MTczNzEwODY4OCwicHJvdmlkZXJfbWV0YSI6Iis5MTg1OTU4MTg4NTciLCJ1c2VyX2lkIjoxMzc5NDUwLCJpc19hZG1pbiI6ZmFsc2V9.GIrZAoX4UFy2_ORqulJc7ivM6bXh6KjtlyezLsHLgZ4`;

const useAuth = create<Auth>((set, get) => ({
  token: token_static,
  meta: { isOnboardingComplete: null },
  updateMeta: (newMeta) => {
    set((currData) => {
      return {
        meta: {
          ...currData.meta,
          ...newMeta,
        },
      };
    });
  },
  clearAuthData: async () => {
    await GoogleSignin.signOut();
    await auth().signOut();
    primitiveStorage.clearAll();
    set({ token: token_static, meta: { isOnboardingComplete: null } });
    queryClient.clear();
  },
  restoreData: async (fetched) => {
    const authToken = token_static;
    // const authToken = primitiveStorage.getString(StorageKeys.AuthToken) ?? null;

    if (!auth().currentUser) {
      set({ token: token_static, meta: { isOnboardingComplete: null } });
      return;
    }
    if (!authToken) {
      return;
    }
    if (!auth().currentUser) {
      set({ token: token_static, meta: { isOnboardingComplete: null } });
      return;
    }
    let profile: UserProfile;
    let count = 0;
    try {
      count += 1;
      profile = await getUserProfile({
        authToken: authToken as string,
      });
      AnalyticsManager.registerUserProperties({ user_id: profile.userId });
      set({
        token: authToken,
        meta: {
          isOnboardingComplete:
            profile.onboardingStatus == 'COMPLETED' ?? false,
          isWhitelistedUser: profile.isWhitelistedUser ?? true,
        },
      });
      primitiveStorage.set(StorageKeys.UserProfile, JSON.stringify(profile));
      if (profile.onboardingStatus === 'COMPLETED') {
        primitiveStorage.set(StorageKeys.IsOnboardingComplete, true);
      }
      fetched(profile);
    } catch (e) {
      logMessage('Fetch profile Failed', ERROR, {
        error: e.toString(),
      });
      if (e.message === 'Unauthorized' || e.message === 'Blacklisted') {
        await primitiveStorage.clearAll();
        set({ token: null, meta: { isOnboardingComplete: null } });
        if (!auth().currentUser) return;
        await auth().signOut();
        await GoogleSignin.signOut();
        return;
      }
      // const savedStateString = primitiveStorage.getString(
      //   UserInfoStorageKeys.OnboardingNavState
      // );
      // const userId = primitiveStorage.getNumber(StorageKeys.UserId);
      // const stateToUserIdMap = savedStateString
      //   ? JSON.parse(savedStateString)
      //   : undefined;
      // const state = stateToUserIdMap?.[userId ?? ''];
      crashlytics().recordError(
        new Error(`Init fetch profile failed : ${e.toString()}`)
      );
      Logger.error({
        error: new Error(`Init fetch profile failed : ${e.toString()}`),
      });
      const isOnboardingComplete = primitiveStorage.getBoolean(
        StorageKeys.IsOnboardingComplete
      );
      if (isOnboardingComplete) {
        if (auth().currentUser) {
          set({ token: authToken, meta: { isOnboardingComplete: true } });
          const profile = primitiveStorage.getString(StorageKeys.UserProfile);
          if (profile) {
            const profileJson = JSON.parse(profile);
            const convertedJson = {
              ...profileJson,
              dob: new Date(profileJson.dob),
            };
            fetched(convertedJson);
          }
          return;
        }
      }

      if (count < 2) {
        count += 1;
        try {
          profile = await getUserProfile({
            authToken: authToken as string,
          });
          primitiveStorage.set(
            StorageKeys.UserProfile,
            JSON.stringify(profile)
          );
          AnalyticsManager.registerUserProperties({ user_id: profile.userId });
          set({
            token: authToken,
            meta: {
              isOnboardingComplete:
                profile.onboardingStatus == 'COMPLETED' ?? false,
              isWhitelistedUser: profile.isWhitelistedUser ?? true,
            },
          });
          fetched(profile);
        } catch (e) {
          const isOnboardingComplete = primitiveStorage.getBoolean(
            StorageKeys.IsOnboardingComplete
          );
          if (isOnboardingComplete) {
            if (auth().currentUser) {
              set({ token: authToken, meta: { isOnboardingComplete: true } });
              const profile = primitiveStorage.getString(
                StorageKeys.UserProfile
              );
              if (profile) {
                const profileJson = JSON.parse(profile);
                const convertedJson = {
                  ...profileJson,
                  dob: new Date(profileJson.dob),
                };

                fetched(convertedJson);
              }
            }
            return;
          } else {
            if (auth().currentUser) {
              set({ token: authToken, meta: { isOnboardingComplete: false } });
            } else {
              set({ token: null, meta: { isOnboardingComplete: null } });
            }
          }
        }
      } else {
        if (auth().currentUser) {
          set({ token: authToken, meta: { isOnboardingComplete: false } });
        } else {
          set({ token: null, meta: { isOnboardingComplete: null } });
        }
      }
    }
  },
  listenToFirebaseAuthState: (callback) => auth().onAuthStateChanged(callback),
  signInWithUserDetails: async (userDetails) => {
    try {
      const { authToken, isOnboardingComplete, userId, isWhitelistedUser } =
        await signInToServer(userDetails);
      AnalyticsManager.registerUserProperties({ user_id: userId });
      primitiveStorage.set(StorageKeys.AuthToken, authToken);
      primitiveStorage.set(
        StorageKeys.IsOnboardingComplete,
        isOnboardingComplete
      );
      primitiveStorage.set(StorageKeys.UserId, userId);
      set({
        token: authToken,
        meta: { isOnboardingComplete, isWhitelistedUser },
      });
    } catch (e) {
      crashlytics().recordError(e);
      if (e.message === 'Blacklisted') {
        Toast.show({
          type: 'warningToast',
          text1:
            'Due to suspicious activity, you have been disabled from using this app.',
        });
        await primitiveStorage.clearAll();
        set({ token: null, meta: { isOnboardingComplete: null } });
        if (!auth().currentUser) return;
        await auth().signOut();
        await GoogleSignin.signOut();
        return;
      }
    }
  },
  sendOtpForNumber: async ({ countryCode, number, isResendAttempt }) => {
    try {
      const confirmation = await auth().signInWithPhoneNumber(
        `${countryCode} ${number}`,
        isResendAttempt
      );
      return confirmation;
    } catch (error) {
      crashlytics().recordError(error);
      AnalyticsManager.logEvent({
        eventType: EventEnum.Login,
        eventName: 'Firebase Auth Failed',
      });
      switch (error.code) {
        case 'auth/too-many-requests':
          throw new Error(
            'Too many sign-in requests received from this device. Please try again later.'
          );
        case 'auth/captcha-check-failed':
          throw new Error(
            'Failed to verify using captcha. Please try again later.'
          );
        case 'auth/internal-error':
          throw new Error('Failed to send OTP. Please try again later.');
        case 'auth/invalid-phone-number':
          throw new Error(
            'The number is invalid. Please enter a valid number.'
          );

        case 'auth/invalid-action-code':
        case 'auth/invalid-credential':
        case 'auth/invalid-custom-token':
        case 'auth/invalid-verification-code':
        case 'auth/invalid-user-token':
          throw new Error(
            'The OTP is incorrect. Please enter the correct OTP.'
          );
        case 'auth/code-expired':
          throw new Error('OTP has expired. Please generate a new OTP.');
        default: {
          const startIndex = error.message.indexOf('] ') + 2;
          const endIndex = error.message.indexOf('.', startIndex) + 1;
          throw new Error(error.message.substring(startIndex, endIndex).trim());
        }
      }
    }
  },
  signInWithApple: async (userDetails: {
    appleIdToken: string;
    firebaseUser: FirebaseAuthTypes.User;
  }) => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.Login,
      eventName: 'Firebase Auth Successful',
    });

    try {
      const { authToken, isOnboardingComplete, userId, isWhitelistedUser } =
        await signInToServer(
          userDetails.firebaseUser,
          userDetails.appleIdToken
        );
      AnalyticsManager.registerUserProperties({ user_id: userId });
      primitiveStorage.set(StorageKeys.AuthToken, authToken);
      primitiveStorage.set(
        StorageKeys.IsOnboardingComplete,
        isOnboardingComplete
      );
      primitiveStorage.set(StorageKeys.UserId, userId);
      set({
        token: authToken,
        meta: { isOnboardingComplete, isWhitelistedUser },
      });
    } catch (e) {
      crashlytics().recordError(e);
      if (e.message === 'Blacklisted') {
        Toast.show({
          type: 'warningToast',
          text1:
            'Due to suspicious activity, you have been disabled from using this app.',
        });
        await primitiveStorage.clearAll();
        set({ token: null, meta: { isOnboardingComplete: null } });
        if (!auth().currentUser) return;
        await auth().signOut();
        getDeviceKey();
        await GoogleSignin.signOut();
        return;
      }
    }
  },
  signInWithGoogle: async (userDetails: FirebaseAuthTypes.User) => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.Login,
      eventName: 'Firebase Auth Successful',
    });
    try {
      const { authToken, isOnboardingComplete, userId, isWhitelistedUser } =
        await signInToServer(userDetails);
      AnalyticsManager.registerUserProperties({ user_id: userId });
      primitiveStorage.set(StorageKeys.AuthToken, authToken);
      primitiveStorage.set(
        StorageKeys.IsOnboardingComplete,
        isOnboardingComplete
      );
      primitiveStorage.set(StorageKeys.UserId, userId);
      set({
        token: authToken,
        meta: { isOnboardingComplete, isWhitelistedUser },
      });
    } catch (e) {
      crashlytics().recordError(e);
      if (e.message === 'Blacklisted') {
        Toast.show({
          type: 'warningToast',
          text1:
            'Due to suspicious activity, you have been disabled from using this app.',
        });
        await primitiveStorage.clearAll();
        set({ token: null, meta: { isOnboardingComplete: null } });
        if (!auth().currentUser) return;
        await auth().signOut();
        await GoogleSignin.signOut();
        return;
      }
    }
  },
  sendCustomOtp: async (phoneNumber, attempt) => {
    const response = await sendOtp({
      phoneNumber: phoneNumber,
      attempt: attempt,
    });
    return response;
  },
  signInWithCustomOTP: async (otp, phoneNumber) => {
    const { data } = await verifyOtp({
      otp,
      phoneNumber,
    });

    const user = await signInWithCustomToken(data.fb_token);
    const { authToken, isOnboardingComplete, userId, isWhitelistedUser } =
      await signInToServer(user);
    AnalyticsManager.registerUserProperties({ user_id: userId });
    primitiveStorage.set(StorageKeys.AuthToken, authToken);
    primitiveStorage.set(
      StorageKeys.IsOnboardingComplete,
      isOnboardingComplete
    );
    primitiveStorage.set(StorageKeys.UserId, userId);
    set({
      token: authToken,
      meta: { isOnboardingComplete, isWhitelistedUser },
    });
  },
  signInWithOtp: async (otp, confirmationResult) => {
    try {
      const credential = await confirmationResult.confirm(otp);
      if (!credential) {
        throw new Error('Could not obtain credential for the user.');
      }
      // const { authToken, isOnboardingComplete, userId, isWhitelistedUser } =
      //   await signInToServer(credential.user);
      // AnalyticsManager.registerUserProperties({ user_id: userId });
      // primitiveStorage.set(StorageKeys.AuthToken, authToken);
      // primitiveStorage.set(
      //   StorageKeys.IsOnboardingComplete,
      //   isOnboardingComplete
      // );
      // set({
      //   token: authToken,
      //   meta: { isOnboardingComplete, isWhitelistedUser },
      // });
    } catch (error) {
      crashlytics().recordError(error);
      switch (error.code) {
        case 'auth/too-many-requests':
          throw new Error(
            'Too many OTP requests received from this device. Please try again later.'
          );
        case 'auth/captcha-check-failed':
          throw new Error(
            'Failed to verify using captcha. Please try again later.'
          );
        case 'auth/internal-error':
          throw new Error('Failed to verify OTP. Please try again later.');
        case 'auth/invalid-action-code':
        case 'auth/invalid-credential':
        case 'auth/invalid-custom-token':
        case 'auth/invalid-verification-code':
        case 'auth/invalid-user-token':
          throw new Error(
            'The OTP is incorrect. Please enter the correct OTP.'
          );
        case 'auth/code-expired':
          throw new Error('OTP has expired. Please generate a new OTP.');
        default: {
          if (error.code) {
            const message = error.code.split('/')[1];
            throw new Error(message);
          } else {
            throw error;
          }
        }
      }
    }
  },
  signOut: async () => {
    const { token } = get();
    if (!token) {
      throw new Error('User already signed out!');
    }
    if (auth().currentUser) {
      await GoogleSignin.signOut();
      await auth().signOut();
    }
    const { deviceKey } = await getDeviceKey();
    await signOut({ authToken: token, deviceKey });
    primitiveStorage.clearAll();
    set({ token: null, meta: { isOnboardingComplete: null } });
    queryClient.clear();
  },
  deleteAccount: async (reason, realm, moreText) => {
    const { token } = get();
    if (!token) {
      throw new Error('User not authenticated!');
    }

    if (auth().currentUser) {
      try {
        await deleteAccount({
          authToken: token,
          reason,
          event: 'SOFT_DELETE',
          reasonMoreText: moreText,
        });
      } catch (e) {
        logMessage(e, 'error', undefined);
        Toast.show({
          type: 'warningToast',
          text1: 'Something went wrong! Please try again',
        });
        return;
      }
      if (realm) {
        realm.write(() => {
          realm.deleteAll();
        });
      }
      await GoogleSignin.signOut();
      await auth().signOut();
      primitiveStorage.clearAll();
      set({ token: null, meta: { isOnboardingComplete: null } });
      queryClient.clear();
      Toast.show({
        type: 'successToast',
        text1: `Your account has been deleted`,
      });
    }
  },
}));

export default useAuth;
