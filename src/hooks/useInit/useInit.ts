import { useEffect } from 'react';

import { useAuth } from '../useAuth';

import { primitiveStorage, StorageKeys } from '@storage';

import { Args } from './types';

/**
 * Sets up initial resources such as loading auth tokens, etc.
 *
 * @param {Function} [args.callback] -
 * Function to be called after the initialization is completed.
 */
const useInit = ({ callback }: Args) => {
  const setToken = useAuth((auth) => auth.setToken);

  /**
   * Performs all the necessary operations needed before the user starts interacting with
   * the app.
   */
  useEffect(() => {
    // Read the saved value of "Auth Token" from storage and load it in memory/store.
    const scanLastSavedToken = async () => {
      const lastSavedToken = primitiveStorage.getString(StorageKeys.AuthToken);
      if (lastSavedToken) {
        setToken(lastSavedToken);
      }

      if (callback) {
        callback();
      }
    };

    scanLastSavedToken();
  }, [setToken, callback]);

  /**
   * Following effects perform all the remaining operations that can happen after the user
   * starts interacting with the app (typically background processes). Mostly includes
   * setting up subscriptions to stores, third-party integrations, etc.
   */
  useEffect(() => {
    /**
     * Listens to changes to "Auth Token" and saves the latest value in storage. If the
     * latest value of the token is `null`, the last saved value of token in storage is
     * deleted.
     */
    const unsubscribe = useAuth.subscribe(({ token }, { token: oldToken }) => {
      if (token === oldToken) {
        return;
      }

      if (token) {
        primitiveStorage.set(StorageKeys.AuthToken, token);
      } else {
        primitiveStorage.delete(StorageKeys.AuthToken);
      }
    });

    return unsubscribe;
  }, []);
};

export { useInit };
