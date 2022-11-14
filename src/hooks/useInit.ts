import { useEffect, useReducer } from 'react';
import { loadAsync as loadFontsAsync } from 'expo-font';

import { useAuth } from './useAuth';

import { primitiveStorage, StorageKeys } from '@storage';

/** Sets up initial resources such as loading auth tokens, etc. */
const useInit = () => {
  const [isCriticalInitCompleted, completeCriticalInit] = useReducer(
    () => true,
    false
  );

  const setToken = useAuth((auth) => auth.setToken);

  /**
   * Performs all the necessary operations needed before the user starts interacting with
   * the app.
   */
  useEffect(() => {
    // Read the saved value of "Auth Token" from storage and load it in memory/store.
    const loadCriticalContent = async () => {
      const fontLoadingPromise = loadFontsAsync({
        'GT-Maru-Regular': require('../assets/fonts/GTMaru-Regular.otf'),
        'GT-Maru-Medium': require('../assets/fonts/GTMaru-Medium.otf'),
        'GT-Maru-Bold': require('../assets/fonts/GTMaru-Bold.otf'),
        'GT-Maru-Black': require('../assets/fonts/GTMaru-Black.otf'),
      });

      const lastSavedToken = primitiveStorage.getString(StorageKeys.AuthToken);
      if (lastSavedToken) {
        setToken(lastSavedToken);
      }

      await fontLoadingPromise;

      completeCriticalInit();
    };

    loadCriticalContent();
  }, [setToken]);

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

  return isCriticalInitCompleted;
};

export { useInit };
