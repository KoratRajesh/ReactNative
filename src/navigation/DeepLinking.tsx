import * as Linking from 'expo-linking';
import { recordScreenAppeared, recordScreenDisappeared } from '../otel';

import { AppState, AppStateStatus } from 'react-native';
import { MetaInfoStorageKeys, primitiveStorage } from '@storage';
import {
  NavigationContainer,
  useNavigationContainerRef,
} from '@react-navigation/native';
import { ReactNode, useCallback, useEffect, useRef } from 'react';
import {
  TimeTrackerQueryData,
  getCachedSessionDetails,
  useAuth,
  useSessionHeartbeatMutation,
} from '@hooks';
import {
  addDeepLinkListener,
  getDataFromDeeplink,
  removeDeepLinkListener,
} from '@utils/deepLinkingUtils';

import { AnalyticsManager } from '@managers';
import { EventRegister } from 'react-native-event-listeners';
import { QueryKeyGenerator } from '@utils';
// import { logTimeOnMixpanel } from './helpers';
import { setNavigationRef } from './NavigationService';
import { useQueryClient } from '@providers';

// import Constants from 'expo-constants';
// import { Linking as RNLinking } from 'react-native';
// import { PostOnboardingFlowRoute } from './flows';

interface Props {
  children: ReactNode;
}

// const appDomain: string = Constants.expoConfig?.extra?.appDomain;
const prefix = Linking.createURL('/');

// TODO: Configure deep linking routes.
// const screens = {
//   Home: '*',
// } satisfies Partial<{
//   [T in PostOnboardingFlowRoute]: any;
// }>;

const linking = {
  // config: { screens },
  prefixes: ['schmooze://', prefix],
};
export type TimeRef = {
  time: number;
  name: string;
};

const DeepLinking = ({ children }: Props) => {
  const navigationRefVal = useNavigationContainerRef();
  const navigationRef = useRef(navigationRefVal);
  const queryClient = useQueryClient();
  const routeNameRef = useRef<TimeRef>({ name: '', time: 0 });
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Set the navigation reference for global navigation
  useEffect(() => {
    setNavigationRef(navigationRefVal);
  }, [navigationRefVal]);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const appState = useRef(AppState.currentState);
  const authToken = useAuth((auth) => auth.token);
  const { mutate } = useSessionHeartbeatMutation({});

  const getSessionData = useCallback(
    (now: number) => {
      const lastTime = routeNameRef.current?.time || 0;
      const elapsedSinceLastUpdate =
        lastTime > 0 ? Math.max(0, now - lastTime) : 0;
      const currentRoute = navigationRef.current?.getCurrentRoute();
      const screenName = currentRoute?.name || routeNameRef.current?.name || '';

      const prevDataStr =
        primitiveStorage.getString(MetaInfoStorageKeys.SessionTimeInfo) ?? '{}';
      let prevData: TimeTrackerQueryData = {} as TimeTrackerQueryData;
      try {
        prevData = JSON.parse(prevDataStr);
      } catch (e) {
        //
      }

      const prevMap =
        typeof prevData?.timeSplitMap === 'object' &&
        prevData?.timeSplitMap !== null
          ? prevData.timeSplitMap
          : {};
      const prevScreenTime = screenName
        ? Number(prevMap[screenName as string]) || 0
        : 0;
      const newScreenTime = prevScreenTime + elapsedSinceLastUpdate;

      const totalTime = (prevData?.totalTime ?? 0) + elapsedSinceLastUpdate;
      const timeSplitMap: Record<string, number> = {
        ...(typeof prevMap === 'object' && prevMap !== null ? prevMap : {}),
      };
      if (screenName && typeof screenName === 'string') {
        timeSplitMap[screenName] = newScreenTime;
      }
      if ('' in timeSplitMap) {
        delete timeSplitMap[''];
      }

      const sessionStartTime =
        primitiveStorage.getNumber(MetaInfoStorageKeys.SessionStartTime) ?? now;

      return {
        totalTime,
        timeSplitMap,
        screenName,
        sessionStartTime,
        newData: {
          sessionId: AnalyticsManager.sessionId,
          totalTime,
          timeSplitMap,
          latestScreen: screenName,
        },
      };
    },
    [navigationRef, routeNameRef]
  );

  // Stable ref for authToken so the interval callback always reads the latest value
  // without needing to be recreated (prevents interval teardown on auth change)
  const authTokenRef = useRef(authToken);
  useEffect(() => {
    authTokenRef.current = authToken;
  }, [authToken]);

  const startHeartbeatInterval = useCallback(() => {
    if (intervalRef.current) return; // already running
    intervalRef.current = setInterval(() => {
      if (appState.current !== 'active' || routeNameRef.current.time === 0)
        return;
      const now = new Date().getTime();
      const { totalTime, timeSplitMap, screenName, sessionStartTime, newData } =
        getSessionData(now);
      const sessionId = AnalyticsManager.sessionId;
      if (!sessionId || !authTokenRef.current) return;
      mutate({
        sessionId,
        totalTime,
        latestScreen: screenName,
        timeSplitMap,
        sessionStartTime,
        sessionEndTime: now,
        retryAttempt: 0,
      });
      // Update storage and refs to maintain consistency
      primitiveStorage.set(
        MetaInfoStorageKeys.SessionTimeInfo,
        JSON.stringify(newData)
      );
      routeNameRef.current.time = now;
    }, 10000);
  }, [getSessionData, mutate]);

  const onReady = useCallback(() => {
    if (navigationRef.current && navigationRef.current.getCurrentRoute()) {
      const name = navigationRef.current.getCurrentRoute()?.name || '';
      routeNameRef.current = { name, time: new Date().getTime() };
      if (name) recordScreenAppeared(name);
      // Start the heartbeat interval now that time is set
      startHeartbeatInterval();
    }
  }, [startHeartbeatInterval]); // stable — no authToken/mutate deps needed
  const inValidateQuery = useCallback(() => {
    primitiveStorage.delete(MetaInfoStorageKeys.SessionTimeInfo);
  }, []);
  const handleAppStateChange = useCallback(
    (nextAppState: AppStateStatus) => {
      if (nextAppState === 'active') {
        const currentTime = new Date().getTime();
        primitiveStorage.set(MetaInfoStorageKeys.SessionStartTime, currentTime);
        // Restart the interval when app comes back to foreground
        if (intervalRef.current) {
          clearInterval(intervalRef.current);
          intervalRef.current = null;
        }
        onReady();
        inValidateQuery();
        if (!authToken) return;
        //send the cached session details to the backend
        const cached = getCachedSessionDetails();
        if (cached.length > 0) {
          // AnalyticsManager.logEvent({
          //   eventType: EventEnum.SessionDetails,
          //   eventName: 'Cached sessions found',
          //   properties: {
          //     no_of_cached_sessions: cached.length,
          //   },
          // });
          cached.forEach((sessionDetail) => {
            mutate({ ...sessionDetail, isRetry: true });
          });
        }
      }
      if (appState.current === 'active' && nextAppState === 'background') {
        if (!authToken) return;
        const now = new Date().getTime();
        const {
          totalTime,
          timeSplitMap,
          screenName,
          sessionStartTime,
          newData,
        } = getSessionData(now);
        const sessionId = AnalyticsManager.sessionId;

        if (sessionId) {
          mutate({
            sessionId,
            totalTime,
            latestScreen: screenName,
            timeSplitMap,
            sessionStartTime,
            sessionEndTime: now,
            retryAttempt: 0,
            event: 'background',
          });

          // Update storage and ref before backgrounding
          primitiveStorage.set(
            MetaInfoStorageKeys.SessionTimeInfo,
            JSON.stringify(newData)
          );
          routeNameRef.current.time = now;
        }
      }
      appState.current = nextAppState;
    },
    [authToken, getSessionData, inValidateQuery, mutate, onReady]
  );
  useEffect(() => {
    const listener = AppState.addEventListener('change', handleAppStateChange);
    primitiveStorage.set(
      MetaInfoStorageKeys.SessionStartTime,
      new Date().getTime()
    );
    // Start heartbeat on mount or when handleAppStateChange changes (e.g. login)
    onReady();
    return () => {
      inValidateQuery();
      listener.remove();
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [handleAppStateChange, inValidateQuery, onReady]);
  const onStateChange = useCallback(async () => {
    queryClient.setQueryData(QueryKeyGenerator.NavigationState(), {
      state: {
        ...navigationRef.current.getState(),
      },
    });
    const sessionId = AnalyticsManager.sessionId;
    const previousRouteName = routeNameRef.current?.name;
    const currentRouteName = navigationRef.current?.getCurrentRoute()?.name;

    // currenly used for schmoozed you tab visit, since we need to read it on component mount, currentRouteName will give previous route name
    primitiveStorage.set(
      MetaInfoStorageKeys.LastRouteName,
      currentRouteName || ''
    );

    if (previousRouteName !== currentRouteName) {
      recordScreenDisappeared();
      if (currentRouteName) recordScreenAppeared(currentRouteName);
      const lastTime = routeNameRef.current?.time || 0;
      const timeOnLastScreen =
        lastTime > 0 ? Math.max(0, new Date().getTime() - lastTime) : 0;
      const prevData =
        primitiveStorage.getString(MetaInfoStorageKeys.SessionTimeInfo) ?? '{}';
      let prevDataObj: TimeTrackerQueryData = {} as TimeTrackerQueryData;
      try {
        prevDataObj = JSON.parse(prevData);
      } catch (e) {
        //
      }
      const prevMap =
        typeof prevDataObj?.timeSplitMap === 'object' &&
        prevDataObj?.timeSplitMap !== null
          ? prevDataObj.timeSplitMap
          : {};
      const prevTime = previousRouteName
        ? Number(prevMap[previousRouteName as string]) || 0
        : 0;
      const newTime = prevTime + timeOnLastScreen;
      const newTimeSplitMap: Record<string, number> = {
        ...(typeof prevMap === 'object' && prevMap !== null ? prevMap : {}),
      };
      if (previousRouteName && typeof previousRouteName === 'string') {
        newTimeSplitMap[previousRouteName] = newTime;
      }
      if ('' in newTimeSplitMap) {
        delete newTimeSplitMap[''];
      }
      const newData = {
        sessionId,
        totalTime: (Number(prevDataObj?.totalTime) || 0) + timeOnLastScreen,
        timeSplitMap: newTimeSplitMap,
        latestScreen: currentRouteName,
      };
      primitiveStorage.set(
        MetaInfoStorageKeys.SessionTimeInfo,
        JSON.stringify(newData)
      );
    }
    routeNameRef.current = {
      name: currentRouteName || '',
      time: new Date().getTime(),
    };
  }, [queryClient]);

  // saperate useeffect hook for Deep linking event listener
  useEffect(() => {
    const deepLinkListener = addDeepLinkListener((data: DeepLinkData) => {
      if (data?.type === 'chat' && data?.chatRoomId) {
        if (navigationRef.current) {
          const navigation = navigationRef.current;
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          (navigation as any).navigate('ChatMessages', {
            screen: 'NonCSChatMessagesList',
            params: {
              chatRoomId: data.chatRoomId,
              lastMessage: data.lastMessage || null,
              selectedTab: data.selectedTab,
            },
          });
        }
      } else if (data?.type === 'GenieSettings') {
        if (navigationRef.current) {
          const navigation = navigationRef.current;
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          (navigation as any).navigate('GenieSettings', {
            chatRoomId: data.chatRoomId,
          });
        }
      }
    });

    return () => {
      if (typeof deepLinkListener === 'string') {
        removeDeepLinkListener(deepLinkListener);
      }
    };
  }, []);
  const handleDeepLink = useCallback((result, componentId: string) => {
    if (!result || !result['type'] || !result.name) {
      return;
    }
    console.log('DeepLinking.tsx', result, componentId);
    const navigation = navigationRef.current;
    const { name, data } = result; //eslint-disable-line @typescript-eslint/no-unused-vars
    // if (
    //   name?.toLowerCase() == 'howtouseschmooze' ||
    //   name?.toLowerCase() == 'howtoschmooze'
    // ) {
    //   // eslint-disable-next-line @typescript-eslint/no-explicit-any
    //   (navigation as any).navigate('BehaviorScore', {
    //     screen: 'HowToUseSchmooze',
    //     params: {
    //       ...data,
    //     },
    //   });
    // } else
    if (name?.toLowerCase() === 'userprofileedit') {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (navigation as any).navigate('UserProfile', {
        screen: 'UserProfileEdit',
        params: {
          openCompletetionModal: data.openCompletetionModal ?? false,
          params: {
            ...data,
          },
        },
      });
    } else if (name?.toLowerCase() === 'verificationtodos') {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (navigation as any).navigate('ProfileVerification', {
        screen: 'VerificationTodos',
        params: {
          ...data,
        },
      });
    } else if (name?.toLowerCase() === 'chatrooms') {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (navigation as any).navigate('ChatList', {
        param: {
          ...data,
        },
      });
    } else if (name?.toLowerCase() === 'chats') {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (navigation as any).navigate('ChatMessages', {
        screen: 'NonCSChatMessagesList',
        params: {
          chatRoomId: data.chatRoomId,
          lastMessage: data.lastMessage || null,
          selectedTab: data.selectedTab,
          ...data,
        },
      });
    } else if (name?.toLowerCase() === 'schmoozedyou') {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (navigation as any).navigate('Home', {
        screen: 'SchmoozedYou',
        params: {
          ...data,
        },
      });
    } else if (name?.toLowerCase() === 'insights') {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (navigation as any).navigate('MemePersonalityInsights', {
        screen: 'PersonalityInsightsHome',
        params: { ...data },
      });
    } else if (name?.toLowerCase() === 'shortcut') {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (navigation as any).navigate('Home', {
        screen: 'Shortcut',
      });
    } else if (name?.toLowerCase() === 'matchprofile') {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (navigation as any).navigate('MatchProfile', {
        screen: 'MatchProfile',
        params: { ...data },
      });
    } else if (name?.toLowerCase() === 'pricing') {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      // (navigation as any).navigate('Monetization', {
      //   screen: 'Pricing',
      //   params: {
      //     groupType: 'ALL',
      //     isSwipeable: true,
      //     ...data,
      //   },
      // });
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (navigation as any).navigate('Monetization', {
        screen: 'PremiumTiers',
        params: {
          groupType: 'SUBSCRIPTION_PLUS',
          source: 'Widget Deeplink',
        },
      });
    }
  }, []);
  //for backend driven deeplinks
  useEffect(() => {
    EventRegister.addEventListener(
      'deeplink',
      ({ url, componentId }: { url: string; componentId: string }) => {
        const result = getDataFromDeeplink(url);
        if (result['type'] == 'deeplink') {
          handleDeepLink(result, componentId);
        }
      }
    );
    return () => {
      EventRegister.removeAllListeners();
    };
  }, [handleDeepLink]);
  return (
    <NavigationContainer
      ref={navigationRefVal}
      linking={linking}
      onReady={onReady}
      onStateChange={onStateChange}
    >
      {children}
    </NavigationContainer>
  );
};

export default DeepLinking;
