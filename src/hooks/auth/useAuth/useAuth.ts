import { AnalyticsManager, EventEnum } from '@managers';
import { Logger, getDeviceKey } from '@utils';
import { StorageKeys, primitiveStorage } from '@storage';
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

import { Auth } from './types';
import { GoogleSignin } from '@react-native-google-signin/google-signin';
import Toast from 'react-native-toast-message';
import { UserProfile } from '@types';
import crashlytics from '@react-native-firebase/crashlytics';
import { create } from 'zustand';
import { queryClient } from '@providers';

const useAuth = create<Auth>((set, get) => ({
  token: null,
  refreshToken: null,
  expiryTime: null,
  refreshTimerId: null,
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
    get().clearRefreshTimer();
    await GoogleSignin.signOut();
    await auth().signOut();
    primitiveStorage.clearAll();
    set({
      token: null,
      refreshToken: null,
      expiryTime: null,
      meta: { isOnboardingComplete: null },
    });
    queryClient.clear();
  },
  restoreData: async (fetched) => {
    const authToken = primitiveStorage.getString(StorageKeys.AuthToken) ?? null;
    const refreshToken =
      primitiveStorage.getString(StorageKeys.RefreshToken) ?? null;
    const tokenExpiryTime =
      primitiveStorage.getNumber(StorageKeys.AuthTokenExpiryTime) ?? null;
    const { setRefreshTimer } = get();

    if (!auth().currentUser) {
      set({
        token: null,
        refreshToken: null,
        expiryTime: null,
        refreshTimerId: null,
        meta: { isOnboardingComplete: null },
      });
      return;
    }
    if (!authToken) {
      return;
    }
    if (!auth().currentUser) {
      set({ token: null, meta: { isOnboardingComplete: null } });
      return;
    }
    if (refreshToken) {
      set({ refreshToken });
    }
    if (tokenExpiryTime) {
      set({ expiryTime: tokenExpiryTime });
      setRefreshTimer();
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
      primitiveStorage.set(
        StorageKeys.AuthTokenExpiryTime,
        Date.now() + 1000 * 60 * authTokenExpiresIn
      );
      const { setRefreshTimer } = get();
      set({
        token: authToken,
        refreshToken,
        expiryTime: Date.now() + 1000 * 60 * authTokenExpiresIn,
        meta: { isOnboardingComplete, isWhitelistedUser },
      });
      setRefreshTimer();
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
      primitiveStorage.set(StorageKeys.UserId, userId);
      const { setRefreshTimer } = get();
      set({
        token: authToken,
        refreshToken,
        expiryTime: Date.now() + 1000 * 60 * authTokenExpiresIn,
        meta: { isOnboardingComplete, isWhitelistedUser },
      });
      setRefreshTimer();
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
      const { setRefreshTimer } = get();
      set({
        token: authToken,
        refreshToken,
        expiryTime: Date.now() + 1000 * 60 * authTokenExpiresIn,
        meta: { isOnboardingComplete, isWhitelistedUser },
      });
      setRefreshTimer();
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
    primitiveStorage.set(StorageKeys.UserId, userId);
    const { setRefreshTimer } = get();
    set({
      token: authToken,
      refreshToken,
      expiryTime: Date.now() + 1000 * 60 * authTokenExpiresIn,
      meta: { isOnboardingComplete, isWhitelistedUser },
    });
    setRefreshTimer();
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
    const { token, clearRefreshTimer } = get();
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
    set({
      token: null,
      refreshToken: null,
      expiryTime: null,
      meta: { isOnboardingComplete: null },
    });
    queryClient.clear();
    clearRefreshTimer();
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
    }
    get().clearRefreshTimer();
  },
  refreshAuthToken: async () => {
    const { token, refreshToken, setRefreshTimer } = get();

    const {
      authToken,
      refreshToken: newRefreshToken,
      authTokenExpiresIn,
    } = await rotateRefreshToken({
      authToken: token,
      refreshToken,
    });
    if (authToken) {
      set({
        token: authToken,
        refreshToken: newRefreshToken,
        expiryTime: Date.now() + 1000 * 60 * authTokenExpiresIn,
      });
      setRefreshTimer();
    }
  },
  setRefreshTimer: () => {
    const { expiryTime, refreshAuthToken } = get();
    if (expiryTime) {
      const timeUntilRefresh = expiryTime - Date.now(); // 1 minute before expiry

      if (timeUntilRefresh > 0) {
        const timerId = setTimeout(async () => {
          await refreshAuthToken();
        }, timeUntilRefresh);

        // Store the timer ID so it can be cleared if needed
        set({ refreshTimerId: timerId });
      } else {
        // If the token is already expired or about to expire, refresh immediately
        refreshAuthToken();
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
    primitiveStorage.set(StorageKeys.AuthToken, authToken);
    primitiveStorage.set(StorageKeys.AuthTokenExpiryTime, authTokenExpiresIn);
    primitiveStorage.set(StorageKeys.RefreshToken, refreshToken);
    primitiveStorage.set(
      StorageKeys.RefreshTokenExpiryTime,
      refreshTokenExpiresIn
    );
    set({
      token: authToken,
      expiryTime: Date.now() + 60 * 1000 * authTokenExpiresIn,
      refreshToken,
    });
  },
}));

export default useAuth;
