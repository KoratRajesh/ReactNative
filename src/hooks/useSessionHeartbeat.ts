import { RefObject, useEffect, useRef } from 'react';
import { AppState, AppStateStatus } from 'react-native';
import { AnalyticsManager } from '@managers';
import useSessionHeartbeatMutation from './userDetails/useSessionHeartbeatMutation';
import { NavigationContainerRefWithCurrent } from '@react-navigation/native';
import { TimeRef } from '../navigation/DeepLinking';

export const useSessionHeartbeat = (
  navigationRef: RefObject<
    NavigationContainerRefWithCurrent<ReactNavigation.RootParamList>
  >,
  routeNameRef: RefObject<TimeRef>
) => {
  const { mutate } = useSessionHeartbeatMutation();
  const appState = useRef(AppState.currentState);

  useEffect(() => {
    const interval = setInterval(() => {
      if (appState.current !== 'active') return;

      const currentRoute = navigationRef.current?.getCurrentRoute();
      if (!currentRoute) return;

      const screenName = currentRoute.name;
      const now = new Date().getTime();
      const elapsed = now - routeNameRef.current.time;

      // Only send if at least 9 seconds have passed
      if (elapsed < 9000) return;

      const sessionId = AnalyticsManager.sessionId;
      if (!sessionId) return;

      mutate({
        sessionId,
        totalTime: elapsed,
        latestScreen: screenName,
        timeSplitMap: {
          [screenName]: elapsed,
        },
        sessionStartTime: routeNameRef.current.time,
        sessionEndTime: now,
        retryAttempt: 0,
        event: 'heartbeat',
      });

      routeNameRef.current.time = now;
    }, 10000);

    return () => clearInterval(interval);
  }, [mutate, navigationRef, routeNameRef]);

  useEffect(() => {
    const handleAppStateChange = (nextAppState: AppStateStatus) => {
      if (appState.current === 'active' && nextAppState === 'background') {
        // App going to background: send 'background' event
        const currentRoute = navigationRef.current?.getCurrentRoute();
        const screenName = currentRoute?.name || routeNameRef.current.name;
        const now = new Date().getTime();
        const elapsed = now - routeNameRef.current.time;
        const sessionId = AnalyticsManager.sessionId;

        if (sessionId) {
          mutate({
            sessionId,
            totalTime: elapsed,
            latestScreen: screenName,
            timeSplitMap: {
              [screenName]: elapsed,
            },
            sessionStartTime: routeNameRef.current.time,
            sessionEndTime: now,
            retryAttempt: 0,
            event: 'background',
          });
        }
      } else if (
        (appState.current === 'background' ||
          appState.current === 'inactive') &&
        nextAppState === 'active'
      ) {
        // App coming back to foreground: update session ID and reset timer
        AnalyticsManager.checkSessionState();
        routeNameRef.current.time = new Date().getTime();
      }
      appState.current = nextAppState;
    };

    const listener = AppState.addEventListener('change', handleAppStateChange);
    return () => {
      listener.remove();
    };
  }, [mutate, navigationRef, routeNameRef]);
};

export default useSessionHeartbeat;
