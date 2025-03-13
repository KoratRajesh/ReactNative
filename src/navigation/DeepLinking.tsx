import * as Linking from 'expo-linking';

import { AppState, AppStateStatus } from 'react-native';
import { MetaInfoStorageKeys, primitiveStorage } from '@storage';
import { ReactNode, useCallback, useEffect, useRef } from 'react';
import {
  TimeTrackerQueryData,
  useFetchInitData,
  useSessionDetailMutation,
} from '@hooks';

import { AnalyticsManager } from '@managers';
import {
  NavigationContainer,
  NavigationContainerRef,
} from '@react-navigation/native';
import { logTimeOnMixpanel } from './helpers';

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
  const routeNameRef = useRef<TimeRef>({ name: '', time: 0 });
  const { data } = useFetchInitData();
  const navigationRef =
    useRef<NavigationContainerRef<ReactNavigation.RootParamList> | null>(null);
  const appState = useRef(AppState.currentState);
  const { mutate } = useSessionDetailMutation({});

  const onReady = useCallback(() => {
    if (navigationRef.current && navigationRef.current.getCurrentRoute()) {
      routeNameRef.current = {
        name: navigationRef.current.getCurrentRoute()?.name ?? '',
        time: new Date().getTime(),
      };
    } else {
      console.log('Navigation state is not ready yet.');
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
      }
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
    const sessionId = AnalyticsManager.sessionId;
    const previousRouteName = routeNameRef.current.name;
    const route = navigationRef.current?.getCurrentRoute();
    const currentRouteName = route?.name ?? '';

    // currenly used for schmoozed you tab visit, since we need to read it on component mount, currentRouteName will give previous route name
    primitiveStorage.set(MetaInfoStorageKeys.LastRouteName, currentRouteName);
    if (previousRouteName && previousRouteName !== currentRouteName) {
      const currentTime = Date.now();
      const timeOnLastScreen =
        currentTime - (routeNameRef.current?.time ?? currentTime);

      if (timeOnLastScreen < 0 || timeOnLastScreen > 24 * 60 * 60 * 1000) {
        console.log('Skip invalid time:', timeOnLastScreen);
        return;
      }

      const prevData =
        primitiveStorage.getString(MetaInfoStorageKeys.SessionTimeInfo) ?? '{}';
      const prevDataObj: TimeTrackerQueryData = JSON.parse(prevData);
      const prevMap = prevDataObj?.timeSplitMap ?? {};
      const prevTime = prevMap[previousRouteName] ?? 0;
      const newTime = prevTime + timeOnLastScreen;
      const updatedTimeSplitMap = {
        ...prevMap,
        [previousRouteName]: newTime,
      };
      const newTotalTime = Object.values(updatedTimeSplitMap).reduce(
        (acc, time) => acc + time,
        0
      );
      const newData = {
        sessionId,
        totalTime: newTotalTime,
        timeSplitMap: updatedTimeSplitMap,
        latestScreen: currentRouteName,
      };
      primitiveStorage.set(
        MetaInfoStorageKeys.SessionTimeInfo,
        JSON.stringify(newData)
      );
    }
    routeNameRef.current = {
      name: currentRouteName,
      time: new Date().getTime(),
    };
  }, []);
  return (
    <NavigationContainer
      ref={navigationRef}
      linking={linking}
      onReady={onReady}
      onStateChange={onStateChange}
    >
      {children}
    </NavigationContainer>
  );
};

export default DeepLinking;
