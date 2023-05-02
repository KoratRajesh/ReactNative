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
  restoreToken: () => {
    const authToken = primitiveStorage.getString(StorageKeys.AuthToken) ?? null;
    set({ token: authToken });
  },
  listenToFirebaseAuthState: (callback) => auth().onAuthStateChanged(callback),
  signInWithUserDetails: async (userDetails) => {
    const { authToken, isOnboardingComplete } = await signInToServer(
      userDetails
    );
    set({ token: authToken });

    return { isOnboardingComplete };
  },
  sendOtpForNumber: async ({ countryCode, number, isResendAttempt }) => {
    try {
      const confirmation = await auth().signInWithPhoneNumber(
        `${countryCode} ${number}`,
        isResendAttempt
      );
      return confirmation;
    } catch (error) {
      const startIndex = error.message.indexOf('] ') + 2;
      const endIndex = error.message.indexOf('.', startIndex) + 1;
      return new Error(error.message.substring(startIndex, endIndex).trim());
    }
  },
  signInWithApple: async () => {
    const userDetails = await signInFirebaseWithApple();
    const { authToken, isOnboardingComplete } = await signInToServer(
      userDetails
    );

    set({ token: authToken });
    primitiveStorage.set(StorageKeys.AuthToken, authToken);

    return { isOnboardingComplete };
  },
  signInWithGoogle: async () => {
    const userDetails = await signInFirebaseWithGoogle();
    const { authToken, isOnboardingComplete } = await signInToServer(
      userDetails
    );

    set({ token: authToken });
    primitiveStorage.set(StorageKeys.AuthToken, authToken);

    return { isOnboardingComplete };
  },
  signInWithOtp: async (otp, confirmationResult) => {
    try {
      const credential = await confirmationResult.confirm(otp);
      if (!credential) {
        throw new Error('Could not obtain credential for the user.');
      }

      const { authToken, isOnboardingComplete } = await signInToServer(
        credential.user
      );
      set({ token: authToken });
      primitiveStorage.set(StorageKeys.AuthToken, authToken);

      return { isOnboardingComplete };
    } catch (error) {
      const message = error.code.split('/')[1].replace(/-/g, ' ');
      throw new Error(message);
    }
  },
  signOut: async () => {
    const { token } = get();
    if (!token) {
      throw new Error('User already logged out!');
    }

    await auth().signOut();
    await signOut({ authToken: token });
    primitiveStorage.clearAll();

    set({ token: null });
  },
  deleteAccount: async (reason, moreText) => {
    const { token } = get();
    if (!token) {
      throw new Error('User not authenticated!');
    }

    await auth().signOut();
    await deleteUser({ authToken: token, reason, moreText });
    primitiveStorage.clearAll();

    set({ token: null });
  },
}));

export default useAuth;
