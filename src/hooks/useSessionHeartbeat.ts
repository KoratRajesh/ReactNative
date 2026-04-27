import { useCallback, RefObject, useEffect, useRef } from 'react';
import { AppState, AppStateStatus } from 'react-native';
import { AnalyticsManager } from '@managers';
import useSessionHeartbeatMutation from './userDetails/useSessionHeartbeatMutation';
import { NavigationContainerRefWithCurrent } from '@react-navigation/native';
import { TimeRef } from '../navigation/DeepLinking';
import { MetaInfoStorageKeys, primitiveStorage } from '@storage';
import { TimeTrackerQueryData } from './useTimeTrackerQuery';

export const useSessionHeartbeat = (
  navigationRef: RefObject<
    NavigationContainerRefWithCurrent<ReactNavigation.RootParamList>
  >,
  routeNameRef: RefObject<TimeRef>
) => {
  const { mutate } = useSessionHeartbeatMutation();
  const appState = useRef(AppState.currentState);

  const getSessionData = useCallback(
    (now: number) => {
      const elapsedSinceLastUpdate = now - routeNameRef.current.time;
      const currentRoute = navigationRef.current?.getCurrentRoute();
      const screenName = currentRoute?.name || routeNameRef.current.name;

      const prevDataStr =
        primitiveStorage.getString(MetaInfoStorageKeys.SessionTimeInfo) ?? '{}';
      const prevData: TimeTrackerQueryData = JSON.parse(prevDataStr);

      const prevMap = prevData?.timeSplitMap ?? {};
      const prevScreenTime = prevMap[screenName] ?? 0;
      const newScreenTime = prevScreenTime + elapsedSinceLastUpdate;

      const totalTime = (prevData?.totalTime ?? 0) + elapsedSinceLastUpdate;
      const timeSplitMap = {
        ...prevMap,
        [screenName]: newScreenTime,
      };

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

  const lastCallTimeRef = useRef(new Date().getTime());

  useEffect(() => {
    const interval = setInterval(() => {
      // Don't call API if user is not in active state or session not initialized
      if (appState.current !== 'active' || routeNameRef.current.time === 0)
        return;

      const now = new Date().getTime();
      const timeSinceLastCall = now - lastCallTimeRef.current;

      // Only send if at least 10 seconds have passed since the last heartbeat
      if (timeSinceLastCall < 10000) return;

      const { totalTime, timeSplitMap, screenName, sessionStartTime, newData } =
        getSessionData(now);
      const sessionId = AnalyticsManager.sessionId;
      if (!sessionId) return;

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
      lastCallTimeRef.current = now;
    }, 1000); // Check more frequently (every 1s) to be precise

    return () => clearInterval(interval);
  }, [getSessionData, mutate, navigationRef, routeNameRef]);

  useEffect(() => {
    const handleAppStateChange = (nextAppState: AppStateStatus) => {
      const prevAppState = appState.current;
      appState.current = nextAppState;

      if (prevAppState === 'active' && nextAppState === 'background') {
        // App going to background: send 'background' event with accumulated data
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
          lastCallTimeRef.current = now;
        }
      } else if (
        (appState.current === 'background' ||
          appState.current === 'inactive') &&
        nextAppState === 'active'
      ) {
        // App coming back to foreground: update session ID and reset timers
        AnalyticsManager.checkSessionState();
        const now = new Date().getTime();
        routeNameRef.current.time = now;
        lastCallTimeRef.current = now;
      }
    };

    const listener = AppState.addEventListener('change', handleAppStateChange);
    return () => {
      listener.remove();
    };
  }, [getSessionData, mutate, navigationRef, routeNameRef]);
};

export default useSessionHeartbeat;
