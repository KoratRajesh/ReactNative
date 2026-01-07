import { FlowName } from '@api/v1/auth/types';
import type { FirebaseAuthTypes } from '@react-native-firebase/auth';
import { Realm } from '@realm/react';
import { UserProfile } from '@types';

export type AuthToken = string;
export type AuthMeta = {
  isOnboardingComplete: boolean | null;
  isWhitelistedUser?: boolean | null;
};

export interface Auth {
  flowName?: FlowName;
  isAdUser?: boolean;
  refreshTimerId: NodeJS.Timeout | null;
  /**
   * The Auth Token that will be used in network requests. It can be either `null` or a
   * value of type `string`. `null` represents that the user is not logged/signed in and
   * vice versa.
   *
   * @defaultValue `null`
   *
   * @privateremarks
   * This should be in sync with storage, i.e. whenever the value changes, it should be
   * updated in storage as well (using Middlewares or other mechanisms). At all times, the
   * value of token held by the object/store should be the source of truth for the value
   * saved in storage. The only exception is when the store is created (during app boot or
   * new instance) where the storage becomes the source for the store.
   */
  readonly token: AuthToken | null;

  readonly meta: AuthMeta;

  readonly refreshToken: AuthToken | null;

  expiryTime: number | null;

  isFetchingNewToken: boolean;

  updateMeta: (data: Partial<AuthMeta>) => void;

  /**
   * Restores token and metadata if saved in storage in previous session.
   *
   * @param {AuthToken | null} token - The value to set for token.
   *
   * @public
   */
  restoreData: (
    profileFetched: (profile: UserProfile) => void
  ) => Promise<void>;

  /**
   * Sends an OTP to the phone number received as argument.
   *
   * @public
   */
  sendOtpForNumber: (args: {
    countryCode: string;
    number: string;
    isResendAttempt?: boolean;
  }) => Promise<FirebaseAuthTypes.ConfirmationResult>;

  /**
   * Signs in to Firebase using phone number by confirming the given OTP. Post
   * confirmation, the token is fetched from the server and is saved in the store.
   *
   * @remarks
   * This should be triggered by clicking on Google Sign-in button.
   */
  signInWithOtp: (
    otp: string,
    confirmationResult: FirebaseAuthTypes.ConfirmationResult
  ) => Promise<void>;

  clearAuthData: () => void;

  sendCustomOtp: (
    phoneNumber: string,
    attempt: number
  ) => Promise<{
    success: boolean;
    data: {
      send_otp_via_firebase: boolean;
    };
  }>;

  signInWithCustomOTP: (otp: string, phoneNumber: string) => Promise<void>;

  /**
   * Signs in to Firebase using Google Sign-in and fetches new auth token from the server.
   * The auth token is saved in the store.
   *
   * @remarks
   * This should be triggered by clicking on Google Sign-in button.
   *
   * @public
   */
  signInWithGoogle: (user: FirebaseAuthTypes.User) => Promise<void>;

  /**
   * Signs in to Firebase using Apple Sign-in and fetches new auth token from the server.
   * The auth token is saved in the store.
   *
   * @remarks
   * This method should only be used on iOS devices. Otherwise, the method will throw an
   * error. Check the OS using the `Platform` module before invoking this method. And this
   * should be triggered by clicking on Apple Sign-in button.
   *
   * @public
   */
  signInWithApple: (userDetails: {
    appleIdToken: string;
    firebaseUser: FirebaseAuthTypes.User;
  }) => Promise<void>;

  /**
   * Obtains a new auth token from the server and saves it to store. The token is also
   * saved in storage.
   *
   * @remarks
   * Only reason this method was created was Firebase sometimes automatically signs in
   * users when user attempts to sign in with OTP. That happens even without user entering
   * the OTP. In those cases, attempting to sign in with OTP does not work since Firebase
   * has already signed in the user. So, this method is provided and meant to be used with
   * Firebase auth state change listeners or with `listenToFirebaseAuthState` method
   * provided by the auth layer.
   *
   * @public
   */
  signInWithUserDetails: (userDetails: FirebaseAuthTypes.User) => Promise<void>;

  /**
   * Attaches a listener to changes in Firebase Auth State. The listener is passed as an
   * argument. The value returned by this method is an unsubscribe function that can be
   * invoked to detach the listener function.
   *
   * @remarks
   * Only reason this method was created was Firebase sometimes automatically signs in
   * users when user attempts to sign in with OTP. That happens even without user entering
   * the OTP. In those cases, attempting to sign in with OTP does not work since Firebase
   * has already signed in the user. So, this method is provided to listen to those
   * changes and is meant to be used with `signInWithUserDetails` method provided by the
   * auth layer.
   *
   * @public
   */
  listenToFirebaseAuthState: (
    callback: FirebaseAuthTypes.AuthListenerCallback
  ) => () => void;

  /**
   * Deletes previously saved token.
   *
   * @remarks
   * This should be triggered by user interaction (clicking a button, etc).
   *
   * @public
   */
  signOut: () => Promise<void>;

  /**
   * Deletes user account.
   *
   * @remarks
   * This should be triggered by user interaction (clicking a button, etc).
   *
   * @public
   */
  deleteAccount: (
    reason: string,
    realm: Realm,
    moreText?: string
  ) => Promise<void>;
  refreshAuthToken: (args: { oldAuthToken?: AuthToken }) => Promise<void>;
  setRefreshTimer: () => void;
  clearRefreshTimer: () => void;
  swapOldAuthToken: () => Promise<void>;
  writeFlowName: (flowName: FlowName) => Promise<void>;
}
