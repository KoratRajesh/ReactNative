import { ReactNode, useCallback, useRef } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import * as Linking from 'expo-linking';
// import Constants from 'expo-constants';
// import { Linking as RNLinking } from 'react-native';
// import { PostOnboardingFlowRoute } from './flows';

import { useEmbraceNavigationTracker } from '@react-native-embrace/react-navigation';
import { AnalyticsManager } from '@managers';
import { queryClient } from '@providers';
import { QueryKeyGenerator } from '@utils';
import { TimeTrackerQueryData } from '@hooks';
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
  // const navigationRef = useRef() as any;
  const routeNameRef = useRef<TimeRef>({ name: '', time: 0 });
  const navigationRef = useRef() as any;
  // Pass the reference to Embrace's Hook
  useEmbraceNavigationTracker(navigationRef);
  const onStateChange = useCallback(async () => {
    const sessionId = AnalyticsManager.sessionId;
    const previousRouteName = routeNameRef.current?.name;
    const currentRouteName = navigationRef.current.getCurrentRoute()?.name;

    if (previousRouteName !== currentRouteName) {
      const timeOnLastScreen =
        new Date().getTime() - routeNameRef.current?.time;
      queryClient.setQueryData<TimeTrackerQueryData>(
        QueryKeyGenerator.TimeTracker(),
        (prev) => {
          const prevMap = prev?.time_split_map ?? {};
          const prevTime = prevMap[previousRouteName];
          const newTime = prevTime
            ? prevTime + timeOnLastScreen
            : timeOnLastScreen;

          return {
            sessionId,
            total_time: prev?.total_time
              ? prev.total_time + timeOnLastScreen
              : timeOnLastScreen,
            time_split_map: {
              ...prevMap,
              [previousRouteName]: newTime,
            },
          };
        }
      );
    }
    routeNameRef.current = {
      name: currentRouteName,
      time: new Date().getTime(),
    };
  }, []);
  const onReady = useCallback(() => {
    routeNameRef.current = {
      name: navigationRef.current.getCurrentRoute().name,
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
