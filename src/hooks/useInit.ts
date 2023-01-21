import { useEffect, useReducer } from 'react';
import { AppState, Platform } from 'react-native';
import { loadAsync as loadFontsAsync } from 'expo-font';
import NetInfo from '@react-native-community/netinfo';
import { onlineManager, focusManager } from '@tanstack/react-query';

import { useAuth } from './auth';

import { primitiveStorage, StorageKeys } from '@storage';

/** Sets up initial resources such as fonts, previously-saved auth token, etc. */
const useInit = () => {
  const [isCriticalInitCompleted, completeCriticalInit] = useReducer(
    () => true,
    false
  );

  const setToken = useAuth((auth) => auth.setToken);

  // Performs all the critical operations before the user starts interacting with the app.
  useEffect(() => {
    const loadCriticalContent = async () => {
      const fontLoadingPromise = loadFontsAsync({
        'GT-Maru-Regular': require('@assets/fonts/GTMaru-Regular.otf'),
        'GT-Maru-Medium': require('@assets/fonts/GTMaru-Medium.otf'),
        'GT-Maru-Bold': require('@assets/fonts/GTMaru-Bold.otf'),
        'GT-Maru-Black': require('@assets/fonts/GTMaru-Black.otf'),
      });

      // Read the saved value of "Auth Token" from storage and load it in memory/store.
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
    const unsubscribeTokenChange = useAuth.subscribe(
      ({ token }, { token: oldToken }) => {
        if (token === oldToken) {
          return;
        }

        if (token) {
          primitiveStorage.set(StorageKeys.AuthToken, token);
        } else {
          primitiveStorage.delete(StorageKeys.AuthToken);
        }
      }
    );

    /**
     * @desciption Listens to changes in Network state and updates React Query.
     * @refer {@link https://tanstack.com/query/v4/docs/react-native#online-status-management}
     */
    onlineManager.setEventListener((setOnline) => {
      return NetInfo.addEventListener((state) => {
        setOnline(!!state.isConnected);
      });
    });

    /**
     * @desciption Updates React Query's focus manager when app's focus state changes.
     * @refer {@link https://tanstack.com/query/v4/docs/react-native#refetch-on-app-focus}
     */
    const appStateSubscription = AppState.addEventListener(
      'change',
      (status) => {
        if (Platform.OS !== 'web') {
          focusManager.setFocused(status === 'active');
        }
      }
    );

    const unsubscribeEverything = () => {
      unsubscribeTokenChange();
      appStateSubscription.remove();
    };

    return unsubscribeEverything;
  }, []);

  return isCriticalInitCompleted;
};

export default useInit;
