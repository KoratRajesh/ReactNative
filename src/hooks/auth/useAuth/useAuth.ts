import { create } from 'zustand';
import auth from '@react-native-firebase/auth';

import {
  signInFirebaseWithApple,
  signInFirebaseWithGoogle,
  signInToServer,
} from './utils';
import { deleteUser, signOut } from '@api';
import { primitiveStorage, StorageKeys } from '@storage';

import { Auth } from './types';

const useAuth = create<Auth>((set, get) => ({
  token: null,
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
  restoreData: () => {
    const authToken = primitiveStorage.getString(StorageKeys.AuthToken) ?? null;
    const isOnboardingComplete =
      primitiveStorage.getBoolean(StorageKeys.IsOnboardingComplete) ?? null;
    set({ token: authToken, meta: { isOnboardingComplete } });
  },
  listenToFirebaseAuthState: (callback) => auth().onAuthStateChanged(callback),
  signInWithUserDetails: async (userDetails) => {
    const { authToken, isOnboardingComplete } = await signInToServer(
      userDetails
    );
    set({ token: authToken, meta: { isOnboardingComplete } });
  },
  sendOtpForNumber: async ({ countryCode, number, isResendAttempt }) => {
    const confirmation = await auth().signInWithPhoneNumber(
      `${countryCode} ${number}`,
      isResendAttempt
    );

    return confirmation;
  },
  signInWithApple: async () => {
    const userDetails = await signInFirebaseWithApple();
    const { authToken, isOnboardingComplete } = await signInToServer(
      userDetails
    );

    set({ token: authToken, meta: { isOnboardingComplete } });
    primitiveStorage.set(StorageKeys.AuthToken, authToken);
    primitiveStorage.set(
      StorageKeys.IsOnboardingComplete,
      isOnboardingComplete
    );
  },
  signInWithGoogle: async () => {
    const userDetails = await signInFirebaseWithGoogle();
    const { authToken, isOnboardingComplete } = await signInToServer(
      userDetails
    );

    set({ token: authToken, meta: { isOnboardingComplete } });
    primitiveStorage.set(StorageKeys.AuthToken, authToken);
    primitiveStorage.set(
      StorageKeys.IsOnboardingComplete,
      isOnboardingComplete
    );
  },
  signInWithOtp: async (otp, confirmationResult) => {
    const credential = await confirmationResult.confirm(otp);
    if (!credential) {
      throw new Error('Could not obtain credential for the user.');
    }

    const { authToken, isOnboardingComplete } = await signInToServer(
      credential.user
    );

    set({ token: authToken, meta: { isOnboardingComplete } });
    primitiveStorage.set(StorageKeys.AuthToken, authToken);
    primitiveStorage.set(
      StorageKeys.IsOnboardingComplete,
      isOnboardingComplete
    );
  },
  signOut: async () => {
    const { token } = get();
    if (!token) {
      throw new Error('User already logged out!');
    }

    await auth().signOut();
    await signOut({ authToken: token });
    primitiveStorage.clearAll();

    set({ token: null, meta: { isOnboardingComplete: null } });
  },
  deleteAccount: async (reason, moreText) => {
    const { token } = get();
    if (!token) {
      throw new Error('User not authenticated!');
    }

    await auth().signOut();
    await deleteUser({ authToken: token, reason, moreText });
    primitiveStorage.clearAll();

    set({ token: null, meta: { isOnboardingComplete: null } });
  },
}));

export default useAuth;
