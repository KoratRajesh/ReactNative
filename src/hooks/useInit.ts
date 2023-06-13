import { useEffect, useReducer } from 'react';
import { AppState, Platform } from 'react-native';
import NetInfo from '@react-native-community/netinfo';
import { onlineManager, focusManager } from '@tanstack/react-query';
import Constants from 'expo-constants';
import { loadAsync as loadFontsAsync } from 'expo-font';
import appsFlyer from 'react-native-appsflyer';
import { GiphySDK } from '@giphy/react-native-sdk';
import { Audio } from 'expo-av';

// import UxCam from 'react-native-ux-cam';

import { useAuth } from './auth';

import { primitiveStorage, StorageKeys } from '@storage';
import { useCountryCodeQuery } from '@hooks';
import messaging from '@react-native-firebase/messaging';

const APPSFLYER_KEYS: Record<string, string> =
  Constants.expoConfig?.extra?.appsflyerKeys;
const GIPHY_API_KEY: string = Constants.expoConfig?.extra?.giphyApiKey;
// const UXCAM_APP_KEY: string = Constants.expoConfig?.extra?.uxCamAppKey;

/** Sets up initial resources such as fonts, previously-saved auth token, etc. */
const useInit = () => {
  const [isCriticalInitCompleted, completeCriticalInit] = useReducer(
    () => true,
    false
  );

  const restoreData = useAuth((auth) => auth.restoreData);
  useCountryCodeQuery();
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
      await restoreData();

      await fontLoadingPromise;

      completeCriticalInit();
    };

    loadCriticalContent();
  }, [restoreData]);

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
    const handleNotificationOpenedApp = (remoteMessage) => {
      console.log(
        'Notification caused app to open from background state:',
        remoteMessage.notification
      );
    };

    const getInitialNotification = async () => {
      try {
        const remoteMessage = await messaging().getInitialNotification();
        if (remoteMessage) {
          console.log(
            'Notification caused app to open from quit state:',
            remoteMessage.notification
          );
        }
      } catch (error) {
        console.log('Error retrieving initial notification:', error);
      }
    };

    // Subscribe to notification opened events
    const unsubscribeNotifications = messaging().onNotificationOpenedApp(
      handleNotificationOpenedApp
    );

    // Check for initial notification when the app loads
    getInitialNotification();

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

    // Giphy SDK configuration
    GiphySDK.configure({ apiKey: GIPHY_API_KEY });

    // Appsflyer SDK configuration
    appsFlyer.initSdk({
      devKey: APPSFLYER_KEYS.devKey,
      isDebug: false,
      appId: APPSFLYER_KEYS.appId,
      timeToWaitForATTUserAuthorization: 10, //for iOS 14.5
    });
    appsFlyer.setAppInviteOneLinkID(APPSFLYER_KEYS.oneLinkId);

    // UXCam SDK configuration

    // UxCam.optIntoSchematicRecordings; // - Add this to enable iOS screen recordings.

    // UxCam.optIntoSchematicRecordings();
    // UxCam.enableAdvancedGestureRecognizers(false);
    // UxCam.startWithConfiguration({
    //   userAppKey: UXCAM_APP_KEY,
    //   enableAutomaticScreenNameTagging: false,
    // });

    //Audio enabled in IOS
    Audio.setAudioModeAsync({ playsInSilentModeIOS: true });

    const unsubscribeEverything = () => {
      unsubscribeTokenChange();
      appStateSubscription.remove();
      // UxCam.stopSessionAndUploadData();
      unsubscribeNotifications();
    };

    return unsubscribeEverything;
  }, []);

  return isCriticalInitCompleted;
};

export default useInit;
