import { useEffect } from 'react';
import { useFonts } from 'expo-font';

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
  const [isFontLoaded] = useFonts({
    'GT-Maru-Regular': require('../../assets/fonts/GTMaru-Regular.otf'),
    'GT-Maru-Medium': require('../../assets/fonts/GTMaru-Medium.otf'),
    'GT-Maru-Bold': require('../../assets/fonts/GTMaru-Bold.otf'),
    'GT-Maru-Black': require('../../assets/fonts/GTMaru-Black.otf'),
  });

  /**
   * Performs all the necessary operations needed before the user starts interacting with
   * the app.
   */
  useEffect(() => {
    let isTokenLoaded = false;

    // Read the saved value of "Auth Token" from storage and load it in memory/store.
    const loadCriticalContent = async () => {
      if (!isTokenLoaded) {
        const lastSavedToken = primitiveStorage.getString(
          StorageKeys.AuthToken
        );

        if (lastSavedToken) {
          setToken(lastSavedToken);
        }

        isTokenLoaded = true;
      }

      if (callback && isFontLoaded && isTokenLoaded) {
        callback();
      }
    };

    loadCriticalContent();
  }, [setToken, callback, isFontLoaded]);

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
