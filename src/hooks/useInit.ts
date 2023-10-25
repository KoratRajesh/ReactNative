import { useEffect, useReducer } from 'react';
import { AppState, Platform } from 'react-native';
import NetInfo from '@react-native-community/netinfo';
import { onlineManager, focusManager } from '@tanstack/react-query';
import Constants from 'expo-constants';
import { loadAsync as loadFontsAsync } from 'expo-font';
import appsFlyer from 'react-native-appsflyer';
import { GiphySDK } from '@giphy/react-native-sdk';
import { Audio } from 'expo-av';
import remoteConfig from '@react-native-firebase/remote-config';

import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';
// import UxCam from 'react-native-ux-cam';

import { useAuth } from './auth';

import { primitiveStorage, StorageKeys } from '@storage';
import {
  useWelcomeApiQuery,
  useFetchUgcTags,
  useFetchProducts,
  useFetchAvailableItems,
  useWelcomeApiMutation,
} from '@hooks';

import { AnalyticsManager, EventEnum } from '@managers';
import { getDeviceKey, QueryKeyGenerator } from '@utils';

import { useQueryClient } from '@providers';
import { getInitData } from '@api';
import Instabug, {
  APM,
  InvocationEvent,
  NetworkLogger,
  WelcomeMessageMode,
} from 'instabug-reactnative';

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
  useFetchUgcTags();
  useFetchProducts();
  useFetchAvailableItems();
  useWelcomeApiQuery();
  Instabug.init({
    token: '961d09bf1b0657085b7329461bcb8156',
    invocationEvents: [InvocationEvent.shake],
  });
  Instabug.setTrackUserSteps(true);
  Instabug.setSessionProfilerEnabled(true);
  Instabug.setWelcomeMessageMode(WelcomeMessageMode.disabled);
  APM.setEnabled(true);
  APM.setNetworkEnabledIOS(true);

  NetworkLogger.setEnabled(true);

  remoteConfig().fetchAndActivate();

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
    const loadCriticalContent = async () => {
      const fontLoadingPromise = loadFontsAsync({
        'GT-Maru-Regular': require('@assets/fonts/GTMaru-Regular.otf'),
        'GT-Maru-Medium': require('@assets/fonts/GTMaru-Medium.otf'),
        'GT-Maru-Bold': require('@assets/fonts/GTMaru-Bold.otf'),
        'GT-Maru-Black': require('@assets/fonts/GTMaru-Black.otf'),
        'BonaNova-Regular': require('@assets/fonts/BonaNova-Regular.ttf'),
        'BonaNova-Bold': require('@assets/fonts/BonaNova-Bold.ttf'),
      });

      // Read the saved value of "Auth Token" from storage and load it in memory/store.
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
    // appsFlyer.onAppOpenAttribution(async (data) => {
    //   console.log('app open data', data);
    // });
    appsFlyer.onInstallConversionData(async (data) => {
      mutate({
        trackingData: data.data as Record<string, unknown>,
        deviceKey: (await getDeviceKey()).deviceKey,

        platformName: Platform.OS,
      });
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
      appStateSubscription.remove();
      AnalyticsManager.stopRecording();
    };

    return unsubscribeEverything;
  }, [mutate]);

  return isCriticalInitCompleted;
};

export default useInit;
