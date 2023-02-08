import { FirebaseAuthTypes } from '@react-native-firebase/auth';

export type AuthToken = string;

export interface Auth {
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

  /**
   * Setter for `token`.
   *
   * @param {AuthToken | null} token - The value to set for token.
   *
   * @public
   */
  setToken: (token: AuthToken | null) => void;

  /**
   * Fetches new token from the server, and saves the new token.
   *
   * @remarks
   * This should be triggered by user interaction (clicking a button, etc).
   *
   * @public
   */
  signIn: (
    userDetails: FirebaseAuthTypes.User
  ) => Promise<{ isOnboardingComplete: boolean }>;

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
  deleteAccount: (reason: string) => Promise<void>;
}
