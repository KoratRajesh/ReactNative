import NetInfo from '@react-native-community/netinfo';
import { focusManager, onlineManager } from '@tanstack/react-query';
import Constants from 'expo-constants';
import { loadAsync as loadFontsAsync } from 'expo-font';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState, Linking, Platform } from 'react-native';
// import appsFlyer from 'react-native-appsflyer';
import { initialize as embraceInitialize } from '@embrace-io/react-native';
import { GiphySDK } from '@giphy/react-native-sdk';
import remoteConfig from '@react-native-firebase/remote-config';
import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';

import { useAuth } from './auth';

import { MetaInfoStorageKeys, primitiveStorage, StorageKeys } from '@storage';

import { AnalyticsManager, EventEnum } from '@managers';
import { getDeviceKey, QueryKeyGenerator } from '@utils';

import { getInitData, nonLoggedInFacebookEvent } from '@api';
import { useQueryClient } from '@providers';
import {
  useAdjustAppOpenAttributionMutation,
  useWelcomeApiQuery,
} from './metaData';

import { AdjustEventTokenEnum } from '@managers/AnalyticsManager';
import { Adjust } from 'react-native-adjust';
import {
  DeeplinkQueryData,
  DeeplinkScreenNames,
  isValidDeeplinkScreen,
} from './useDeeplinkData';
import { type InterventionQueryData } from './useInterventionData';

const GIPHY_API_KEY: string = Constants.expoConfig?.extra?.giphyApiKey;

// const UXCAM_APP_KEY: string = Constants.expoConfig?.extra?.uxCamAppKey;

/** Sets up initial resources such as fonts, previously-saved auth token, etc. */

const useInit = () => {
  const [isCriticalInitCompleted, setIsCriticalInitCompleted] = useState(false);
  const initCompleted = useRef(false);
  const sentAppOpenEvent = useRef(false);
  const queryClient = useQueryClient();
  const restoreData = useAuth((auth) => auth.restoreData);
  const authToken = primitiveStorage.getString(StorageKeys.AuthToken);

  const { mutate: adjustAppOpenMutate } = useAdjustAppOpenAttributionMutation(
    {}
  );
  // const { mutate: appsflyerAppOpenMutate } =
  //   useAppsflyerAppOpenAttributionMutation({});
  // const { mutate: appsflyerInstallMutate } =
  //   useAppsflyerInstallAttributionMutation({});
  useWelcomeApiQuery();

  useEffect(() => {
    AnalyticsManager.initialize();
    // Only initialize Embrace on iOS, Android uses Firebase Performance
    if (Platform.OS === 'ios') {
      embraceInitialize();
    }
  }, []);

  const handleDeepLink = useCallback(
    ({ url }: { url: string }) => {
      if (!url) return;
      console.log('url', url);
      if (url.includes('adj')) {
        const params = new URLSearchParams(url.split('?')[1]);
        const campaign = params.get('adj_campaign');
        const adgroup = params.get('adj_adgroup');
        const label = params.get('adj_label');
        const creative = params.get('adj_creative');
        const screen = params.get('screen');
        const aibot = params.get('aibot');
        const postId = params.get('post_id');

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
        queryClient.setQueryData(
          QueryKeyGenerator.DeeplinkInfo(),
          (data?: DeeplinkQueryData) => ({
            ...(data ?? {}),
            screen: isValidDeeplinkScreen(screen ?? '')
              ? (screen as DeeplinkScreenNames)
              : undefined,
            url,
            navigated: false,
            personaId: aibot ? parseInt(aibot) : undefined,
            otherData: {
              postId: postId ? parseInt(postId) : undefined,
            },
          })
        );
      }
    },
    [adjustAppOpenMutate, queryClient]
  );

  useEffect(() => {
    const subscription = Linking.addEventListener('url', handleDeepLink);
    Linking.getInitialURL().then((url) => url && handleDeepLink({ url }));
    return () => subscription.remove();
  }, [handleDeepLink]);

  // Log app events
  const logAppEvents = useCallback(async () => {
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
      eventName: isNewUser ? 'New User' : 'Old User',
    });
    AnalyticsManager.sendAppEventToAdjust(
      isNewUser ? AdjustEventTokenEnum.NewUser : AdjustEventTokenEnum.OldUser
    );
  }, []);
  // Critical initialization
  useEffect(() => {
    if (initCompleted.current) return;

    const loadCriticalContent = async () => {
      try {
        const promises = [
          activateKeepAwakeAsync('app'),
          loadFontsAsync({
            'GT-Maru-Regular': require('@assets/fonts/GTMaru-Regular.otf'),
            'GT-Maru-Medium': require('@assets/fonts/GTMaru-Medium.otf'),
            'GT-Maru-Medium-Oblique': require('@assets/fonts/GT-Maru-Medium-Oblique.otf'),
            'GT-Maru-Regular-Oblique': require('@assets/fonts/GT-Maru-Regular-Oblique.otf'),
            'GT-Maru-Bold-Oblique': require('@assets/fonts/GT-Maru-Bold-Oblique.otf'),
            'GT-Maru-Bold': require('@assets/fonts/GTMaru-Bold.otf'),
            'GT-Maru-Black': require('@assets/fonts/GTMaru-Black.otf'),
            'BonaNova-Regular': require('@assets/fonts/BonaNova-Regular.ttf'),
            'BonaNova-Bold': require('@assets/fonts/BonaNova-Bold.ttf'),
          }),
          remoteConfig().setConfigSettings({ minimumFetchIntervalMillis: 100 }),
          remoteConfig().setDefaults({
            baseUrl: 'https://drogon.schmooze.tech',
          }),
          remoteConfig().fetchAndActivate(),
          restoreData(async (profile) => {
            queryClient.setQueryData(QueryKeyGenerator.SelfUser(), profile);
            if (authToken) {
              console.log('initDatafrom--init', authToken);
              try {
                const data = await getInitData({ authToken });
                queryClient.setQueryData(QueryKeyGenerator.InitData(), data);
              } catch (e) {
                console.error('Error fetching init data:', e);
              }
            }
          }),
        ];
        await Promise.all(promises);
        // Mark initialization as complete
        initCompleted.current = true;
        setIsCriticalInitCompleted(true);
        console.log('Critical init completed');
      } catch (e) {
        console.error('Error during critical init:', e);
        // Ensure completion even on error to avoid blocking
        initCompleted.current = true;
        setIsCriticalInitCompleted(true);
      }
    };

    loadCriticalContent();
    logAppEvents();
    return () => deactivateKeepAwake('app');
  }, [authToken, queryClient, restoreData, logAppEvents]);

  useEffect(() => {
    const unsubscribeNetInfo = NetInfo.addEventListener((state) => {
      onlineManager.setOnline(!!state.isConnected);
    });

    GiphySDK.configure({ apiKey: GIPHY_API_KEY });

    // appsFlyer.setOneLinkCustomDomains(
    //   ['schmooze.onelink.me', 'link.schmooze.tech', 'join.schmooze.tech'],
    //   (a) => console.log(a),
    //   (e) => console.log(e)
    // );
    // appsFlyer.initSdk({
    //   devKey: APPSFLYER_KEYS.devKey,
    //   isDebug: false,
    //   appId: APPSFLYER_KEYS.appId,
    //   timeToWaitForATTUserAuthorization: 0,
    // });
    // appsFlyer.setAppInviteOneLinkID(APPSFLYER_KEYS.oneLinkId);
    // appsFlyer.onAppOpenAttribution(async (data) => {
    //   appsFlyer.getAppsFlyerUID(async (e, uid) => {
    //     appsflyerAppOpenMutate({
    //       trackingData: data.data as Record<string, unknown>,
    //       deviceKey: (await getDeviceKey()).deviceKey,
    //       platformName: Platform.OS,
    //       appsflyerId: uid,
    //     });
    //   });
    // });
    // appsFlyer.onInstallConversionData(async (data) => {
    //   if (data.status === 'success' && !sentAttributionData.current) {
    //     sentAttributionData.current = true;
    //     appsFlyer.getAppsFlyerUID(async (e, uid) => {
    //       console.log(e);
    //       appsflyerInstallMutate({
    //         trackingData: data.data,
    //         deviceKey: (await getDeviceKey()).deviceKey,
    //         appsflyerId: uid,
    //         platformName: Platform.OS,
    //       });
    //     });
    //   }
    // });
    // appsFlyer.onDeepLink((data) => console.log(data, 'deeplink'));

    return () => {
      unsubscribeNetInfo();
      AnalyticsManager.stopRecording();
    };
  }, []);

  // App state and query data updates
  useEffect(() => {
    const updateQueryData = async () => {
      await new Promise((resolve) => setTimeout(resolve, 20 * 1000));
      queryClient.setQueryData(
        QueryKeyGenerator.Intervention(),
        (data: InterventionQueryData) => ({
          ...data,
          showRatingReferralPrompt: true,
        })
      );
      primitiveStorage.delete(MetaInfoStorageKeys.YayPressedRecently);
      primitiveStorage.delete(MetaInfoStorageKeys.YayPressTime);
      primitiveStorage.delete(MetaInfoStorageKeys.YayBackgroundTimestamp);
    };

    const appStateSubscription = AppState.addEventListener(
      'change',
      async (status) => {
        if (Platform.OS === 'web') return;
        const yayPressed = primitiveStorage.getBoolean(
          MetaInfoStorageKeys.YayPressedRecently
        );
        if (status === 'background') {
          primitiveStorage.set(
            MetaInfoStorageKeys.YayBackgroundTimestamp,
            new Date().getTime().toString()
          );
        } else if (status === 'active' && yayPressed) {
          const yayBackgroundTimestamp = primitiveStorage.getString(
            MetaInfoStorageKeys.YayBackgroundTimestamp
          );
          if (yayBackgroundTimestamp) {
            const backgroundTime = parseInt(yayBackgroundTimestamp, 10);
            const currentTime = new Date().getTime();
            if (currentTime - backgroundTime > 5 * 60 * 1000) {
              await updateQueryData();
            }
          }
          focusManager.setFocused(true);
        } else {
          focusManager.setFocused(status === 'active');
        }
      }
    );

    return () => appStateSubscription.remove();
  }, [queryClient]);

  return isCriticalInitCompleted;
};

export default useInit;
