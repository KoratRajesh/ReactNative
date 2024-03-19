import { ReactNode, useCallback, useEffect, useRef } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import * as Linking from 'expo-linking';
// import Constants from 'expo-constants';
// import { Linking as RNLinking } from 'react-native';
// import { PostOnboardingFlowRoute } from './flows';

import { useEmbraceNavigationTracker } from '@react-native-embrace/react-navigation';
import { AnalyticsManager, EventEnum } from '@managers';
import { TimeTrackerQueryData } from '@hooks';
import { AppState, AppStateStatus } from 'react-native';
import { MetaInfoStorageKeys, primitiveStorage } from '@storage';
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

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const navigationRef = useRef() as any;
  const sessionStartTime = useRef(new Date().getTime());
  // Pass the reference to Embrace's Hook
  useEmbraceNavigationTracker(navigationRef);
  const appState = useRef(AppState.currentState);

  const onReady = useCallback(() => {
    if (navigationRef.current && navigationRef.current.getCurrentRoute()) {
      routeNameRef.current = {
        name: navigationRef.current.getCurrentRoute().name,
        time: new Date().getTime(),
      };
    }
  }, []);
  const inValidateQuery = useCallback(async () => {
    await primitiveStorage.set(MetaInfoStorageKeys.SessionTimeInfo, '{}');
  }, []);
  const handleAppStateChange = useCallback(
    (nextAppState: AppStateStatus) => {
      if (nextAppState === 'active') {
        sessionStartTime.current = new Date().getTime();
        onReady();
        inValidateQuery();
      }
      if (appState.current === 'active' && nextAppState === 'background') {
        const prevData =
          primitiveStorage.getString(MetaInfoStorageKeys.SessionTimeInfo) ??
          '{}';
        const data: TimeTrackerQueryData = JSON.parse(prevData);
        inValidateQuery();
        const timeSpent = new Date().getTime() - sessionStartTime.current;
        if (Object.keys(data).length === 0) {
          const timeProperties: TimeTrackerQueryData = {
            latestScreen: routeNameRef.current.name,
            sessionId: AnalyticsManager.sessionId,
            timeSplitMap: {
              [routeNameRef.current.name]: timeSpent,
            },
            totalTime: timeSpent,
          };
          AnalyticsManager.logEvent({
            eventType: EventEnum.SessionDetails,
            eventName: 'Screen vs time map',
            properties: { timeProperties },
          });
        } else {
          const currentTime = new Date().getTime();
          const timeOfLastScreenEnter = routeNameRef.current.time;
          const timeSpentOnLastScreen = currentTime - timeOfLastScreenEnter;
          const newTimeMap = { ...data.timeSplitMap };
          newTimeMap[data.latestScreen] = newTimeMap[data.latestScreen]
            ? newTimeMap[data.latestScreen] + timeSpentOnLastScreen
            : timeSpentOnLastScreen;
          const timeProperties: TimeTrackerQueryData = {
            latestScreen: data.latestScreen,
            sessionId: data.sessionId,
            timeSplitMap: newTimeMap,
            totalTime: timeSpent,
          };
          AnalyticsManager.logEvent({
            eventType: EventEnum.SessionDetails,
            eventName: 'Screen vs time map',
            properties: { timeProperties },
          });
        }
      }
    },
    [inValidateQuery, onReady]
  );
  useEffect(() => {
    const listener = AppState.addEventListener('change', handleAppStateChange);
    return () => {
      inValidateQuery();
      listener.remove();
    };
  }, [handleAppStateChange, inValidateQuery]);

  const onStateChange = useCallback(async () => {
    const sessionId = AnalyticsManager.sessionId;
    const previousRouteName = routeNameRef.current?.name;
    const currentRouteName = navigationRef.current.getCurrentRoute()?.name;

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
