import { AnalyticsManager, EventEnum } from '@managers';
import { Logger, getDeviceKey } from '@utils';
import { MetaInfoStorageKeys, StorageKeys, primitiveStorage } from '@storage';
import auth, { FirebaseAuthTypes } from '@react-native-firebase/auth';
import {
  deleteAccount,
  getNewAuthToken,
  getUserProfile,
  rotateRefreshToken,
  sendOtp,
  signOut,
  verifyOtp,
} from '@api';
import { signInToServer, signInWithCustomToken } from './utils';

import { AdjustEventTokenEnum } from '@managers/AnalyticsManager';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Auth } from './types';
import { GoogleSignin } from '@react-native-google-signin/google-signin';
import Toast from 'react-native-toast-message';
import { UserProfile } from '@types';
import crashlytics from '@react-native-firebase/crashlytics';
import { create } from 'zustand';
import { queryClient } from '@providers';
import useSendFacebookEventMutation from '@hooks/useSendFacebookEventMutation';
import LottieStorage from 'native/LottieStorage';

const useAuth = create<Auth>((set, get) => ({
  token: null,
  refreshToken: null,
  expiryTime: null,
  refreshTimerId: null,
  isFetchingNewToken: false,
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
  useSendFacebookEventMutation: useSendFacebookEventMutation,
  clearAuthData: async () => {
    try {
      await GoogleSignin.signOut();
      await auth().signOut();
      primitiveStorage.clearAll();
      AsyncStorage.clear();
      primitiveStorage.set(MetaInfoStorageKeys.InstallEventSent, true);
      set({
        token: null,
        refreshToken: null,
        expiryTime: null,
        meta: { isOnboardingComplete: null },
      });
      queryClient.clear();
      const hasSaved = await LottieStorage.hasSavedLottie();
      if (hasSaved) await LottieStorage.clearLottie();
    } catch (e) {
      primitiveStorage.clearAll();
      AsyncStorage.clear();
      primitiveStorage.set(MetaInfoStorageKeys.InstallEventSent, true);
      set({
        token: null,
        refreshToken: null,
        expiryTime: null,
        meta: { isOnboardingComplete: null },
      });
      queryClient.clear();
      const hasSaved = await LottieStorage.hasSavedLottie();
      if (hasSaved) await LottieStorage.clearLottie();
    }
  },
  restoreData: async (fetched) => {
    const authToken = primitiveStorage.getString(StorageKeys.AuthToken) ?? null;
    const refreshToken =
      primitiveStorage.getString(StorageKeys.RefreshToken) ?? null;
    const tokenExpiryTime =
      primitiveStorage.getNumber(StorageKeys.AuthTokenExpiryTime) ?? null;

    if (!auth().currentUser) {
      primitiveStorage.clearAll();
      primitiveStorage.set(MetaInfoStorageKeys.InstallEventSent, true);
      set({
        token: null,
        refreshToken: null,
        expiryTime: null,
        refreshTimerId: null,
        meta: { isOnboardingComplete: null },
      });
      const hasSaved = await LottieStorage.hasSavedLottie();
      if (hasSaved) await LottieStorage.clearLottie();
      return;
    }
    if (!authToken) {
      return;
    }

    if (refreshToken) {
      set({ refreshToken });
    }
    if (tokenExpiryTime && tokenExpiryTime >= 0) {
      const timeUntilRefresh = tokenExpiryTime - Date.now() - 60 * 1000; // 1 minute before expiry

      if (timeUntilRefresh > 0) {
        // clearRefreshTimer();
        // const timerId = setTimeout(async () => {
        //   await get().refreshAuthToken({ oldAuthToken: authToken });
        // }, timeUntilRefresh);
        // set({ token: authToken });
        // // Store the timer ID so it can be cleared if needed
        // set({ refreshTimerId: timerId });
      } else {
        // If the token is already expired or about to expire, refresh immediately
        // await get().refreshAuthToken({ oldAuthToken: authToken });
      }
    } else {
      set({ token: authToken });
    }

    if (get().token === null) {
      set({ token: authToken });
    }

    let profile: UserProfile;
    let count = 0;
    try {
      count += 1;

      profile = await getUserProfile({
        authToken: get().token as string,
      });
      AnalyticsManager.registerUserProperties({ user_id: profile.userId });
      set({
        token: get().token,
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
      if (e.message === 'Unauthorized' || e.message === 'Blacklisted') {
        await primitiveStorage.clearAll();
        primitiveStorage.set(MetaInfoStorageKeys.InstallEventSent, true);
        set({ token: null, meta: { isOnboardingComplete: null } });
        if (!auth().currentUser) return;
        await auth().signOut();
        await GoogleSignin.signOut();
        const hasSaved = await LottieStorage.hasSavedLottie();
        if (hasSaved) await LottieStorage.clearLottie();
        return;
      }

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
          set({ token: get().token, meta: { isOnboardingComplete: true } });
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
            authToken: get().token as string,
          });
          primitiveStorage.set(
            StorageKeys.UserProfile,
            JSON.stringify(profile)
          );
          AnalyticsManager.registerUserProperties({ user_id: profile.userId });
          set({
            token: get().token,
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
              set({ token: get().token, meta: { isOnboardingComplete: true } });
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
              set({
                token: get().token,
                meta: { isOnboardingComplete: false },
              });
            } else {
              primitiveStorage.clearAll();
              primitiveStorage.set(MetaInfoStorageKeys.InstallEventSent, true);
              set({ token: null, meta: { isOnboardingComplete: null } });
              const hasSaved = await LottieStorage.hasSavedLottie();
              if (hasSaved) await LottieStorage.clearLottie();
            }
          }
        }
      } else {
        if (auth().currentUser) {
          set({ token: get().token, meta: { isOnboardingComplete: false } });
        } else {
          primitiveStorage.clearAll();
          primitiveStorage.set(MetaInfoStorageKeys.InstallEventSent, true);
          set({ token: null, meta: { isOnboardingComplete: null } });
          const hasSaved = await LottieStorage.hasSavedLottie();
          if (hasSaved) await LottieStorage.clearLottie();
        }
      }
    }
  },
  listenToFirebaseAuthState: (callback) => auth().onAuthStateChanged(callback),
  signInWithUserDetails: async (userDetails) => {
    try {
      const {
        authToken,
        isOnboardingComplete,
        userId,
        isWhitelistedUser,
        authTokenExpiresIn,
        refreshToken,
      } = await signInToServer(userDetails);
      AnalyticsManager.registerUserProperties({ user_id: userId });
      primitiveStorage.set(StorageKeys.AuthToken, authToken);
      primitiveStorage.set(
        StorageKeys.IsOnboardingComplete,
        isOnboardingComplete
      );
      primitiveStorage.set(StorageKeys.UserId, userId);

      primitiveStorage.set(StorageKeys.RefreshToken, refreshToken);
      const expiryTime = Date.now() + 1000 * authTokenExpiresIn;
      primitiveStorage.set(StorageKeys.AuthTokenExpiryTime, expiryTime);

      set({
        token: authToken,
        refreshToken,
        expiryTime,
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
        primitiveStorage.set(MetaInfoStorageKeys.InstallEventSent, true);
        set({ token: null, meta: { isOnboardingComplete: null } });
        if (!auth().currentUser) return;
        await auth().signOut();
        await GoogleSignin.signOut();
        const hasSaved = await LottieStorage.hasSavedLottie();
        if (hasSaved) await LottieStorage.clearLottie();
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
      const {
        authToken,
        isOnboardingComplete,
        userId,
        isWhitelistedUser,
        authTokenExpiresIn,
        refreshToken,
      } = await signInToServer(
        userDetails.firebaseUser,
        userDetails.appleIdToken
      );
      AnalyticsManager.registerUserProperties({ user_id: userId });
      primitiveStorage.set(StorageKeys.AuthToken, authToken);
      primitiveStorage.set(
        StorageKeys.IsOnboardingComplete,
        isOnboardingComplete
      );
      const expiryTime = Date.now() + 1000 * authTokenExpiresIn;
      primitiveStorage.set(StorageKeys.AuthTokenExpiryTime, expiryTime);
      primitiveStorage.set(StorageKeys.RefreshToken, refreshToken);
      primitiveStorage.set(StorageKeys.UserId, userId);

      set({
        token: authToken,
        refreshToken,
        expiryTime,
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
        primitiveStorage.set(MetaInfoStorageKeys.InstallEventSent, true);
        set({ token: null, meta: { isOnboardingComplete: null } });
        if (!auth().currentUser) return;
        await auth().signOut();
        getDeviceKey();
        await GoogleSignin.signOut();
        const hasSaved = await LottieStorage.hasSavedLottie();
        if (hasSaved) await LottieStorage.clearLottie();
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
      const {
        authToken,
        isOnboardingComplete,
        userId,
        isWhitelistedUser,
        authTokenExpiresIn,
        refreshToken,
      } = await signInToServer(userDetails);
      AnalyticsManager.registerUserProperties({ user_id: userId });
      primitiveStorage.set(StorageKeys.AuthToken, authToken);
      primitiveStorage.set(
        StorageKeys.IsOnboardingComplete,
        isOnboardingComplete
      );
      const expiryTime = Date.now() + 1000 * authTokenExpiresIn;
      primitiveStorage.set(StorageKeys.AuthTokenExpiryTime, expiryTime);
      primitiveStorage.set(StorageKeys.UserId, userId);
      primitiveStorage.set(StorageKeys.RefreshToken, refreshToken);

      set({
        token: authToken,
        refreshToken,
        expiryTime,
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
        primitiveStorage.set(MetaInfoStorageKeys.InstallEventSent, true);
        set({ token: null, meta: { isOnboardingComplete: null } });
        if (!auth().currentUser) return;
        await auth().signOut();
        await GoogleSignin.signOut();
        const hasSaved = await LottieStorage.hasSavedLottie();
        if (hasSaved) await LottieStorage.clearLottie();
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
    const {
      authToken,
      isOnboardingComplete,
      userId,
      isWhitelistedUser,
      authTokenExpiresIn,
      refreshToken,
    } = await signInToServer(user);
    AnalyticsManager.registerUserProperties({ user_id: userId });
    primitiveStorage.set(StorageKeys.AuthToken, authToken);
    primitiveStorage.set(
      StorageKeys.IsOnboardingComplete,
      isOnboardingComplete
    );
    const expiryTime = Date.now() + 1000 * authTokenExpiresIn;
    primitiveStorage.set(StorageKeys.AuthTokenExpiryTime, expiryTime);
    primitiveStorage.set(StorageKeys.RefreshToken, refreshToken);
    primitiveStorage.set(StorageKeys.UserId, userId);

    set({
      token: authToken,
      refreshToken,
      expiryTime,
      meta: { isOnboardingComplete, isWhitelistedUser },
    });
  },
  signInWithOtp: async (otp, confirmationResult) => {
    try {
      const credential = await confirmationResult.confirm(otp);
      if (!credential) {
        throw new Error('Could not obtain credential for the user.');
      }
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
    try {
      await signOut({ authToken: token, deviceKey });
      primitiveStorage.clearAll();
      primitiveStorage.set(MetaInfoStorageKeys.InstallEventSent, true);
      AsyncStorage.clear();
      set({
        token: null,
        refreshToken: null,
        expiryTime: null,
        meta: { isOnboardingComplete: null },
      });
      queryClient.clear();
      const hasSaved = await LottieStorage.hasSavedLottie();
      if (hasSaved) await LottieStorage.clearLottie();
    } catch (e) {
      primitiveStorage.clearAll();
      primitiveStorage.set(MetaInfoStorageKeys.InstallEventSent, true);
      AsyncStorage.clear();
      set({
        token: null,
        refreshToken: null,
        expiryTime: null,
        meta: { isOnboardingComplete: null },
      });
      queryClient.clear();
      const hasSaved = await LottieStorage.hasSavedLottie();
      if (hasSaved) await LottieStorage.clearLottie();
    }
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
      primitiveStorage.set(MetaInfoStorageKeys.InstallEventSent, true);
      AsyncStorage.clear();
      AnalyticsManager.sendAppEventToAdjust(
        AdjustEventTokenEnum.DeletedAccount
      );
      set({
        token: null,
        refreshToken: null,
        expiryTime: null,
        meta: { isOnboardingComplete: null },
      });
      queryClient.clear();
      Toast.show({
        type: 'successToast',
        text1: `Your account has been deleted`,
      });
      const hasSaved = await LottieStorage.hasSavedLottie();
      if (hasSaved) await LottieStorage.clearLottie();
    } else {
      await GoogleSignin.signOut();
      await auth().signOut();
      primitiveStorage.clearAll();
      primitiveStorage.set(MetaInfoStorageKeys.InstallEventSent, true);
      set({
        token: null,
        refreshToken: null,
        expiryTime: null,
        meta: { isOnboardingComplete: null },
      });
      AsyncStorage.clear();
      queryClient.clear();
      AnalyticsManager.sendAppEventToAdjust(
        AdjustEventTokenEnum.DeletedAccount
      );
      Toast.show({
        type: 'successToast',
        text1: `Your account has been deleted`,
      });
      const hasSaved = await LottieStorage.hasSavedLottie();
      if (hasSaved) await LottieStorage.clearLottie();
    }
  },
  refreshAuthToken: async ({ oldAuthToken }) => {
    const {
      token,
      refreshToken,

      isFetchingNewToken,
    } = get();
    if (isFetchingNewToken) return;
    set({ isFetchingNewToken: true });

    const maxRetries = 5;
    let retries = 0;
    let success = false;

    while (retries <= maxRetries && !success) {
      try {
        const {
          authToken,
          refreshToken: newRefreshToken,
          authTokenExpiresIn,
        } = await rotateRefreshToken({
          authToken: oldAuthToken ? oldAuthToken : token,
          refreshToken,
        });

        if (authToken) {
          const expiryTime = Date.now() + 1000 * authTokenExpiresIn;
          primitiveStorage.set(StorageKeys.AuthToken, authToken);
          primitiveStorage.set(StorageKeys.AuthTokenExpiryTime, expiryTime);
          primitiveStorage.set(StorageKeys.RefreshToken, newRefreshToken);
          set({
            token: authToken,
            refreshToken: newRefreshToken,
            expiryTime,
          });

          success = true;
        }
      } catch (e) {
        retries++;
        if (retries <= maxRetries) {
          // Wait for a short time before retrying (you can adjust this delay)
          await new Promise((resolve) => setTimeout(resolve, 1000 * retries));
        }
      }
    }

    if (!success) {
      console.error('Token refresh failed after all retry attempts');
      // Here you might want to handle the case where all retries have failed
      // For example, you could trigger a re-authentication flow
    }

    set({ isFetchingNewToken: false });
  },
  setRefreshTimer: async () => {
    const { expiryTime, refreshAuthToken } = get();
    if (expiryTime) {
      const timeUntilRefresh = expiryTime - Date.now() - 60 * 1000; // 1 minute before expiry

      if (timeUntilRefresh > 0) {
        const timerId = setTimeout(async () => {
          await refreshAuthToken({});
        }, timeUntilRefresh);

        // Store the timer ID so it can be cleared if needed
        set({ refreshTimerId: timerId });
      } else {
        // If the token is already expired or about to expire, refresh immediately
        await refreshAuthToken({});
      }
    }
  },

  clearRefreshTimer: () => {
    const { refreshTimerId } = get();
    if (refreshTimerId) {
      clearTimeout(refreshTimerId);
      set({ refreshTimerId: null });
    }
  },
  swapOldAuthToken: async () => {
    const { token } = get();
    const {
      authToken,
      authTokenExpiresIn,
      refreshToken,
      refreshTokenExpiresIn,
    } = await getNewAuthToken({ authToken: token });
    const expiryTime = Date.now() + 1000 * authTokenExpiresIn;
    primitiveStorage.set(StorageKeys.AuthToken, authToken);
    primitiveStorage.set(StorageKeys.AuthTokenExpiryTime, expiryTime);
    primitiveStorage.set(StorageKeys.RefreshToken, refreshToken);
    primitiveStorage.set(
      StorageKeys.RefreshTokenExpiryTime,
      refreshTokenExpiresIn
    );
    set({
      token: authToken,
      expiryTime,
      refreshToken,
    });
  },
}));

export default useAuth;
