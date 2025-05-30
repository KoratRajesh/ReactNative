import { useCallback, useEffect, useReducer, useRef } from 'react';
import { AppState, Linking, Platform } from 'react-native';
import NetInfo from '@react-native-community/netinfo';
import { onlineManager, focusManager } from '@tanstack/react-query';
import Constants from 'expo-constants';
import { loadAsync as loadFontsAsync } from 'expo-font';
import appsFlyer from 'react-native-appsflyer';
import { GiphySDK } from '@giphy/react-native-sdk';
import remoteConfig from '@react-native-firebase/remote-config';
import { initialize as embraceInitialize } from '@embrace-io/react-native';

import { Audio } from 'expo-av';
import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';

import { useAuth } from './auth';

import { MetaInfoStorageKeys, primitiveStorage } from '@storage';

import { AnalyticsManager, EventEnum } from '@managers';
import { getDeviceKey, QueryKeyGenerator } from '@utils';

import { useQueryClient } from '@providers';
import { getInitData, nonLoggedInFacebookEvent } from '@api';
import {
  useWelcomeApiQuery,
  useAppsflyerAppOpenAttributionMutation,
  useAppsflyerInstallAttributionMutation,
  useAdjustAppOpenAttributionMutation,
} from './metaData';

import { type InterventionQueryData } from './useInterventionData';
import { Adjust } from 'react-native-adjust';
import { AdjustEventTokenEnum } from '@managers/AnalyticsManager';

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

  const initCompleted = useRef(false);
  const client = useQueryClient();
  const restoreData = useAuth((auth) => auth.restoreData);
  const sentAppOpenEvent = useRef(false);
  const authToken = useAuth((auth) => auth.token);

  const sentAttributionData = useRef(false);

  // const { mutate: adjustInstallMutate } = useAdjustInstallAttributionMutation(
  //   {}
  // );
  const { mutate: adjustAppOpenMutate } = useAdjustAppOpenAttributionMutation(
    {}
  );
  const { mutate: appsflyerAppOpenMutate } =
    useAppsflyerAppOpenAttributionMutation({});
  const { mutate: appsflyerInstallMutate } =
    useAppsflyerInstallAttributionMutation({});

  AnalyticsManager.initialize();
  useWelcomeApiQuery();
  embraceInitialize();
  // Adjust.getAttribution((a) => {
  //   Adjust.getAdid((id) => {
  //     if (sentAdjustInstallData.current) return;
  //     sentAdjustInstallData.current = true;
  //     // adjustInstallMutate({
  //     //   trackingData: a,
  //     //   adjustId: id,
  //     //   phoneNumber: '',
  //     // });
  //   });
  //   console.log('attribution', a);
  // });
  const handleDeepLink = useCallback(
    (deeplink: { url: string }) => {
      console.log('url', deeplink.url);
      if (deeplink.url.includes('adj')) {
        const params = new URLSearchParams(deeplink.url.split('?')[1]);
        console.log('params', params);
        const campaign = params.get('adj_campaign');
        const adgroup = params.get('adj_adgroup');
        const label = params.get('adj_label');
        const creative = params.get('adj_creative');
        Adjust.getAdid(async (id) => {
          adjustAppOpenMutate({
            trackingData: {
              campaign,
              adgroup,
              clickLabel: label,
              creative: creative ?? '',
            },
            adjustId: id,

            deviceKey: (await getDeviceKey()).deviceKey,
            platformName: Platform.OS,
          });
        });
      }
    },
    [adjustAppOpenMutate]
  );

  useEffect(() => {
    Linking.addEventListener('url', handleDeepLink);
    Linking.getInitialURL().then((url) => {
      if (url) {
        handleDeepLink({ url });
      }
    });
    return () => {
      Linking.removeAllListeners('url');
    };
  }, [handleDeepLink]);

  const logAppEvents = async () => {
    if (sentAppOpenEvent.current) return;
    sentAppOpenEvent.current = true;
    if (!primitiveStorage.getBoolean(MetaInfoStorageKeys.InstallEventSent)) {
      primitiveStorage.set(MetaInfoStorageKeys.InstallEventSent, true);
      AnalyticsManager.sendAppEventToAdjust(AdjustEventTokenEnum.AppInstalled);
      AnalyticsManager.registerAdsEvent('app_installed');
      nonLoggedInFacebookEvent({
        eventName: 'App Installed',
      });
    }

    const { isNewUser } = await getDeviceKey();
    if (isNewUser) AnalyticsManager.registerAdsEvent('first_open_install');
    AnalyticsManager.logEvent({
      eventType: EventEnum.AppOpen,
      eventName: !isNewUser ? 'Old User' : 'New User',
    });
    AnalyticsManager.sendAppEventToAdjust(
      isNewUser ? AdjustEventTokenEnum.NewUser : AdjustEventTokenEnum.OldUser
    );
  };

  // Performs all the critical operations before the user starts interacting with the app.

  useEffect(() => {
    if (initCompleted.current) return;
    activateKeepAwakeAsync('app');
    logAppEvents();

    const loadCriticalContent = async () => {
      const fontLoadingPromise = loadFontsAsync({
        'GT-Maru-Regular': require('@assets/fonts/GTMaru-Regular.otf'),
        'GT-Maru-Medium': require('@assets/fonts/GTMaru-Medium.otf'),
        'GT-Maru-Medium-Oblique': require('@assets/fonts/GT-Maru-Medium-Oblique.otf'),
        'GT-Maru-Regular-Oblique': require('@assets/fonts/GT-Maru-Regular-Oblique.otf'),
        'GT-Maru-Bold-Oblique': require('@assets/fonts/GT-Maru-Bold-Oblique.otf'),
        'GT-Maru-Bold': require('@assets/fonts/GTMaru-Bold.otf'),
        'GT-Maru-Black': require('@assets/fonts/GTMaru-Black.otf'),
        'BonaNova-Regular': require('@assets/fonts/BonaNova-Regular.ttf'),
        'BonaNova-Bold': require('@assets/fonts/BonaNova-Bold.ttf'),
      });

      const processInitData = async () => {
        await restoreData(async (profile) => {
          client.setQueryData(QueryKeyGenerator.SelfUser(), () => {
            return profile;
          });
          if (!authToken) return;
          try {
            const data = await getInitData({ authToken: authToken });
            client.setQueryData(QueryKeyGenerator.InitData(), data);
          } catch (e) {
            console.error('Error fetching init data:', e);
          }
        });

        await fontLoadingPromise;
        console.log('complete init');
        initCompleted.current = true;
        completeCriticalInit();
      };

      try {
        remoteConfig().onConfigUpdated((event, error) => {
          if (error !== undefined) {
            console.log(error.message, 'error', error);
          } else {
            // Activate the new config so it is in effect
            remoteConfig().activate();
          }
        });
      } catch (e) {
        console.error('Error setting up remote config:', e);
      }

      // Configure remote config settings and defaults
      try {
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
                await processInitData();
              })
              .catch(async () => {
                await processInitData();
              });
          })
          .catch(() => {
            remoteConfig()
              .setDefaults({
                baseUrl: 'https://drogon.schmooze.tech',
              })
              .then(() => remoteConfig().fetchAndActivate())
              .then(async () => {
                await processInitData();
              })
              .catch(async () => {
                await processInitData();
              });
          });
      } catch (e) {
        console.error('Error configuring remote config:', e);
        await processInitData();
      }
      // Read the saved value of "Auth Token" from storage and load it in memory/store.
    };

    loadCriticalContent();
    return () => {
      deactivateKeepAwake('app');
    };
  }, [authToken, client, restoreData]);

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

    // const unsubscribeTokenChange = useAuth.subscribe(
    //   (
    //     { token, refreshToken, expiryTime },
    //     {
    //       token: oldToken,
    //       refreshToken: oldRefreshToken,
    //       expiryTime: oldExpiryTime,
    //     }
    //   ) => {
    //     // if (token !== oldToken) {
    //     //   if (token) {
    //     //     primitiveStorage.set(StorageKeys.AuthToken, token);
    //     //   } else {
    //     //     primitiveStorage.delete(StorageKeys.AuthToken);
    //     //   }
    //     // }
    //     // if (refreshToken !== oldRefreshToken) {
    //     //   if (refreshToken) {
    //     //     primitiveStorage.set(StorageKeys.RefreshToken, refreshToken);
    //     //   } else {
    //     //     primitiveStorage.delete(StorageKeys.RefreshToken);
    //     //   }
    //     // }
    //     // if (expiryTime != oldExpiryTime) {
    //     //   if (expiryTime)
    //     //     primitiveStorage.set(StorageKeys.AuthTokenExpiryTime, expiryTime);
    //     //   else {
    //     //     primitiveStorage.delete(StorageKeys.AuthTokenExpiryTime);
    //     //   }
    //     // }
    //   }
    // );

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
      appsFlyer.getAppsFlyerUID(async (e, uid) => {
        appsflyerAppOpenMutate({
          trackingData: data.data as Record<string, unknown>,
          deviceKey: (await getDeviceKey()).deviceKey,
          platformName: Platform.OS,
          appsflyerId: uid,
        });
      });
    });
    appsFlyer.onInstallConversionData(async (data) => {
      if (data.status === 'success' && !sentAttributionData.current) {
        appsFlyer.getAppsFlyerUID(async (e, uid) => {
          console.log(e);
          appsflyerInstallMutate({
            trackingData: data.data,
            deviceKey: (await getDeviceKey()).deviceKey,
            appsflyerId: uid,
            platformName: Platform.OS,
          });
          sentAttributionData.current = true;
        });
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
      AnalyticsManager.stopRecording();
    };

    return unsubscribeEverything;
  }, [appsflyerAppOpenMutate, appsflyerInstallMutate]);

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
        if (Platform.OS === 'web') return;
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
