import * as Linking from 'expo-linking';

import { AppState, AppStateStatus } from 'react-native';
import { MetaInfoStorageKeys, primitiveStorage } from '@storage';
import {
  NavigationContainer,
  useNavigationContainerRef,
} from '@react-navigation/native';
import { ReactNode, useCallback, useEffect, useRef } from 'react';
import {
  TimeTrackerQueryData,
  useFetchInitData,
  useSessionDetailMutation,
} from '@hooks';

import { AnalyticsManager, SimpleFrameTracker } from '@managers';
import { EmbraceNavigationTracker } from '@embrace-io/react-native-navigation';
import { QueryKeyGenerator } from '@utils';
import { logTimeOnMixpanel } from './helpers';
import { useEmbrace } from '@embrace-io/react-native';
import { useQueryClient } from '@providers';
import {
  addDeepLinkListener,
  removeDeepLinkListener,
} from '@utils/deepLinkingUtils';
export let CURRENT_ROUTE_NAME = 'MemeSwipe';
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
  useEmbrace({
    ios: {
      appId: '9TV2M',
      disableAutomaticViewCapture: true,
    },
  });
  const navigationRefVal = useNavigationContainerRef();
  const navigationRef = useRef(navigationRefVal);
  const queryClient = useQueryClient();
  const routeNameRef = useRef<TimeRef>({ name: '', time: 0 });
  const { data } = useFetchInitData();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const appState = useRef(AppState.currentState);
  const { mutate } = useSessionDetailMutation({});
  const onReady = useCallback(() => {
    if (navigationRef.current && navigationRef.current.getCurrentRoute()) {
      const currentRouteName =
        navigationRef.current.getCurrentRoute()?.name || '';
      routeNameRef.current = {
        name: currentRouteName,
        time: new Date().getTime(),
      };
      // Start frame tracking for the initial screen
      SimpleFrameTracker.getInstance().startTracking(currentRouteName);
    }
  }, []);
  const inValidateQuery = useCallback(() => {
    primitiveStorage.delete(MetaInfoStorageKeys.SessionTimeInfo);
  }, []);
  const handleAppStateChange = useCallback(
    (nextAppState: AppStateStatus) => {
      if (nextAppState === 'active') {
        const currentTime = new Date().getTime();
        primitiveStorage.set(MetaInfoStorageKeys.SessionStartTime, currentTime);
        onReady();
        inValidateQuery();
        // Resume frame tracking when app becomes active
        if (routeNameRef.current.name) {
          SimpleFrameTracker.getInstance().startTracking(
            routeNameRef.current.name
          );
        }
      }
      if (appState.current === 'active' && nextAppState === 'background') {
        logTimeOnMixpanel({
          lastScreen: routeNameRef.current.name,
          timeOfLastScreenEnter: routeNameRef.current.time,
          mutate,
          sendEventToBackend:
            data?.sendSessionTimeTrackingEventToBackend ?? true,
          sendEventToMixpanel:
            data?.sendSessionTimeTrackingEventToMixpanel ?? true,
        });
        // Stop frame tracking when app goes to background
        SimpleFrameTracker.getInstance().stopTracking();
      }
      appState.current = nextAppState;
    },
    [
      data?.sendSessionTimeTrackingEventToBackend,
      data?.sendSessionTimeTrackingEventToMixpanel,
      inValidateQuery,
      mutate,
      onReady,
    ]
  );
  useEffect(() => {
    const listener = AppState.addEventListener('change', handleAppStateChange);
    primitiveStorage.set(
      MetaInfoStorageKeys.SessionStartTime,
      new Date().getTime()
    );
    return () => {
      inValidateQuery();
      listener.remove();
    };
  }, [handleAppStateChange, inValidateQuery]);
  const onStateChange = useCallback(async () => {
    queryClient.setQueryData(QueryKeyGenerator.NavigationState(), {
      state: {
        ...navigationRef.current.getState(),
      },
    });
    const sessionId = AnalyticsManager.sessionId;
    const previousRouteName = routeNameRef.current?.name;
    const currentRouteName = navigationRef.current.getCurrentRoute()?.name;
    CURRENT_ROUTE_NAME = currentRouteName || '';
    // currenly used for schmoozed you tab visit, since we need to read it on component mount, currentRouteName will give previous route name
    primitiveStorage.set(
      MetaInfoStorageKeys.LastRouteName,
      currentRouteName || ''
    );

    if (previousRouteName !== currentRouteName) {
      const timeOnLastScreen =
        new Date().getTime() - routeNameRef.current?.time;
      const prevData =
        primitiveStorage.getString(MetaInfoStorageKeys.SessionTimeInfo) ?? '{}';
      const prevDataObj: TimeTrackerQueryData = JSON.parse(prevData);
      const prevMap = prevDataObj?.timeSplitMap ?? {};
      const prevTime = prevMap[previousRouteName];
      const newTime = prevTime ? prevTime + timeOnLastScreen : timeOnLastScreen;
      const newData = {
        sessionId,
        totalTime: prevDataObj?.totalTime
          ? prevDataObj.totalTime + timeOnLastScreen
          : timeOnLastScreen,
        timeSplitMap: {
          ...prevMap,
          [previousRouteName]: newTime,
        },
        latestScreen: currentRouteName,
      };
      primitiveStorage.set(
        MetaInfoStorageKeys.SessionTimeInfo,
        JSON.stringify(newData)
      );

      // Update frame tracking for new screen
      if (currentRouteName) {
        SimpleFrameTracker.getInstance().updateScreen(currentRouteName);
      }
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

  return (
    <NavigationContainer
      ref={navigationRefVal}
      linking={linking}
      onReady={onReady}
      onStateChange={onStateChange}
    >
      <EmbraceNavigationTracker
        ref={navigationRef}

        // screenAttributes={{

        // }}
      >
        {children}
      </EmbraceNavigationTracker>
    </NavigationContainer>
  );
};

export default DeepLinking;
