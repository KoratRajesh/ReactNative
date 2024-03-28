import { useEffect, useReducer, useRef } from 'react';
import { AppState, Platform } from 'react-native';
import NetInfo from '@react-native-community/netinfo';
import { onlineManager, focusManager } from '@tanstack/react-query';
import Constants from 'expo-constants';
import { loadAsync as loadFontsAsync } from 'expo-font';
import appsFlyer from 'react-native-appsflyer';
import { GiphySDK } from '@giphy/react-native-sdk';
import remoteConfig from '@react-native-firebase/remote-config';

import { Audio } from 'expo-av';
// import { initialize } from 'react-native-embrace';
import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';

import { useAuth } from './auth';

import { MetaInfoStorageKeys, primitiveStorage, StorageKeys } from '@storage';

import { AnalyticsManager, EventEnum } from '@managers';
import { getDeviceKey, QueryKeyGenerator } from '@utils';

import { useQueryClient } from '@providers';
import { getInitData } from '@api';
import {
  useAppOpenAttributionMutation,
  useWelcomeApiMutation,
  useWelcomeApiQuery,
} from './metaData';

import { useFetchAvailableItems, useFetchProducts } from './products';
import { type InterventionQueryData } from './useInterventionData';

import { initialize, logMessage } from '@embrace-io/react-native';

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
  const client = useQueryClient();
  const restoreData = useAuth((auth) => auth.restoreData);

  const authToken = useAuth((auth) => auth.token);

  const { mutate } = useWelcomeApiMutation({});

  const sentAttributionData = useRef(false);

  const { mutate: appOpenMutate } = useAppOpenAttributionMutation({});
  useFetchProducts();
  useFetchAvailableItems();
  useWelcomeApiQuery();

  const logAppEvents = async () => {
    const { isNewUser } = await getDeviceKey();
    if (isNewUser) AnalyticsManager.registerAdsEvent('first_open_install');
    AnalyticsManager.logEvent({
      eventType: EventEnum.AppOpen,
      eventName: !isNewUser ? 'Old User' : 'New User',
    });
  };

  // Performs all the critical operations before the user starts interacting with the app.

  useEffect(() => {
    activateKeepAwakeAsync('app');
    logAppEvents();
    // initialize();
    initialize();
    const loadCriticalContent = async () => {
      const fontLoadingPromise = loadFontsAsync({
        'GT-Maru-Regular': require('@assets/fonts/GTMaru-Regular.otf'),
        'GT-Maru-Medium': require('@assets/fonts/GTMaru-Medium.otf'),
        'GT-Maru-Medium-Oblique': require('@assets/fonts/GT-Maru-Medium-Oblique.otf'),
        'GT-Maru-Bold': require('@assets/fonts/GTMaru-Bold.otf'),
        'GT-Maru-Black': require('@assets/fonts/GTMaru-Black.otf'),
        'BonaNova-Regular': require('@assets/fonts/BonaNova-Regular.ttf'),
        'BonaNova-Bold': require('@assets/fonts/BonaNova-Bold.ttf'),
      });

      remoteConfig().onConfigUpdated((event, error) => {
        if (error !== undefined) {
          logMessage(error.message, 'error', error);
        } else {
          // Updated keys are keys that are added, removed, or changed value, metadata, or source
          // Note: A key is considered updated if it is different then the activated config.
          //       If the new config is never activated, the same keys will remain in the set of
          //       of updated keys passed to the callback on every config update

          // If you use realtime updates, the SDK fetches the new config for you.
          // However, you must activate the new config so it is in effect
          remoteConfig().activate();
        }
      });

      // unsubscribe the listener when no longer needed - remote config will close the network socket if there
      // are no active listeners, potentially minimizing application user data and battery usage.

      remoteConfig()
        .setConfigSettings({
          minimumFetchIntervalMillis: 100,
        })
        .then(() => {
          remoteConfig()
            .setDefaults({
              baseUrl: 'https://drogon.schmooze.tech',
            })
            .then(() => remoteConfig().fetchAndActivate())
            .then(async () => {
              await restoreData(async (profile) => {
                client.setQueryData(QueryKeyGenerator.SelfUser(), () => {
                  return profile;
                });
                if (!authToken) return;
                try {
                  const data = await getInitData({ authToken: authToken });
                  client.setQueryData(QueryKeyGenerator.InitData(), data);
                } catch (e) {
                  return;
                }
              });

              await fontLoadingPromise;
              console.log('complete init');
              completeCriticalInit();
            });
        })
        .catch(() => {
          remoteConfig()
            .setDefaults({
              baseUrl: 'https://drogon.schmooze.tech',
            })
            .then(() => remoteConfig().fetchAndActivate())
            .then(async () => {
              await restoreData(async (profile) => {
                client.setQueryData(QueryKeyGenerator.SelfUser(), () => {
                  return profile;
                });
                if (!authToken) return;
                try {
                  const data = await getInitData({ authToken: authToken });
                  client.setQueryData(QueryKeyGenerator.InitData(), data);
                } catch (e) {
                  return;
                }
              });

              await fontLoadingPromise;
              console.log('complete init');
              completeCriticalInit();
            });
        });

      // Read the saved value of "Auth Token" from storage and load it in memory/store.
    };

    loadCriticalContent();
    return () => {
      deactivateKeepAwake('app');
    };
  }, [restoreData, client, authToken]);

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
    AnalyticsManager.initialize();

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

    // Giphy SDK configuration
    GiphySDK.configure({ apiKey: GIPHY_API_KEY });
    appsFlyer.setOneLinkCustomDomains(
      ['schmooze.onelink.me', 'link.schmooze.tech', 'join.schmooze.tech'],
      (a) => {
        console.log(a);
      },
      (e) => {
        console.log(e);
      }
    );
    // Appsflyer SDK configuration
    appsFlyer.initSdk({
      devKey: APPSFLYER_KEYS.devKey,
      isDebug: false,
      appId: APPSFLYER_KEYS.appId,
      timeToWaitForATTUserAuthorization: 0, //for iOS 14.5
    });
    appsFlyer.setAppInviteOneLinkID(APPSFLYER_KEYS.oneLinkId);
    appsFlyer.onAppOpenAttribution(async (data) => {
      appOpenMutate({
        trackingData: data.data as Record<string, unknown>,
        deviceKey: (await getDeviceKey()).deviceKey,

        platformName: Platform.OS,
      });
    });
    appsFlyer.onInstallConversionData(async (data) => {
      if (data.status === 'success' && !sentAttributionData.current) {
        mutate({
          trackingData: data.data as Record<string, unknown>,
          deviceKey: (await getDeviceKey()).deviceKey,

          platformName: Platform.OS,
        });
        sentAttributionData.current = true;
      }
    });
    appsFlyer.onDeepLink((data) => {
      console.log(data, 'deeplink');
    });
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
      AnalyticsManager.stopRecording();
    };

    return unsubscribeEverything;
  }, [appOpenMutate, mutate]);

  useEffect(() => {
    const updateQueryData = async () => {
      await new Promise((resolve) => setTimeout(resolve, 20 * 1000)); // 20 seconds delay

      // Modify the query data using the React Query client
      client.setQueryData(
        QueryKeyGenerator.Intervention(),
        (data: InterventionQueryData) => {
          return {
            ...data,
            showRatingReferralPrompt: true,
          };
        }
      );

      // Clear relevant storage keys
      primitiveStorage.delete(MetaInfoStorageKeys.YayPressedRecently);
      primitiveStorage.delete(MetaInfoStorageKeys.YayPressTime);
      primitiveStorage.delete(MetaInfoStorageKeys.YayBackgroundTimestamp);
    };
    /**
     * @desciption Updates React Query's focus manager when app's focus state changes.
     * @refer {@link https://tanstack.com/query/v4/docs/react-native#refetch-on-app-focus}
     */
    const appStateSubscription = AppState.addEventListener(
      'change',
      async (status) => {
        if (Platform.OS == 'web') return;
        const yayPressed = primitiveStorage.getBoolean(
          MetaInfoStorageKeys.YayPressedRecently
        );

        if (status === 'background') {
          const currentTimestamp = new Date().getTime(); // Use milliseconds
          primitiveStorage.set(
            MetaInfoStorageKeys.YayBackgroundTimestamp,
            currentTimestamp.toString()
          );
        } else if (status === 'active') {
          const yayBackgroundTimestamp = primitiveStorage.getString(
            MetaInfoStorageKeys.YayBackgroundTimestamp
          );

          if (yayPressed && yayBackgroundTimestamp) {
            const backgroundTime = parseInt(yayBackgroundTimestamp, 10); // Parse as integer (milliseconds)
            const currentTime = new Date().getTime(); // Use milliseconds
            const timeInBackground = currentTime - backgroundTime;
            // Check if it's resuming from the background and 5 minutes have passed
            if (timeInBackground > 5 * 60 * 1000) {
              updateQueryData();
            }
          }

          focusManager.setFocused(status === 'active');
        }
      }
    );

    const unsubscribeEverything = () => {
      appStateSubscription.remove();
    };
    return unsubscribeEverything;
  }, [client]);

  return isCriticalInitCompleted;
};

export default useInit;
