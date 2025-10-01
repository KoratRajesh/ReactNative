import { AnalyticsManager, EventEnum } from '@managers';
import { MetaInfoStorageKeys, primitiveStorage } from '@storage';

import { TimeTrackerQueryData } from '@hooks';
import { UseMutateFunction } from '@tanstack/react-query';

export type Props = {
  lastScreen: string;
  timeOfLastScreenEnter: number;
  mutate: UseMutateFunction<unknown, unknown, unknown, unknown>;
  sendEventToBackend: boolean;
  sendEventToMixpanel: boolean;
};
export const logTimeOnMixpanel = async ({
  lastScreen,
  timeOfLastScreenEnter,
  mutate,
  sendEventToBackend,
  sendEventToMixpanel,
}: Props) => {
  const prevData =
    primitiveStorage.getString(MetaInfoStorageKeys.SessionTimeInfo) ?? '{}';
  const data: TimeTrackerQueryData = JSON.parse(prevData);

  const serverTimestampDelta =
    primitiveStorage.getNumber(MetaInfoStorageKeys.ServerTimestampDelta) ?? 0;

  const startTime =
    (primitiveStorage.getNumber(MetaInfoStorageKeys.SessionStartTime) ?? 0) +
    serverTimestampDelta;

  const timeSpent = new Date().getTime() + serverTimestampDelta - startTime;
  if (Object.keys(data).length === 0) {
    const timeProperties: TimeTrackerQueryData = {
      latestScreen: lastScreen,
      sessionId: AnalyticsManager.sessionId,
      timeSplitMap: {
        [lastScreen]: timeSpent,
      },
      totalTime: timeSpent,
    };
    if (sendEventToMixpanel)
      AnalyticsManager.logEvent({
        eventType: EventEnum.SessionDetails,
        eventName: 'Screen vs time map',
        properties: { timeProperties },
      });
    if (sendEventToBackend)
      mutate({
        latestScreen: lastScreen,
        sessionId: AnalyticsManager.sessionId,
        timeSplitMap: {
          [lastScreen]: timeSpent,
        },
        totalTime: timeSpent,
        sessionEndTime:
          new Date().getTime() +
          (primitiveStorage.getNumber(
            MetaInfoStorageKeys.ServerTimestampDelta
          ) ?? 0),
        sessionStartTime: startTime,
      });
  } else {
    const currentTime = new Date().getTime();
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
    if (sendEventToBackend)
      mutate({
        latestScreen: data.latestScreen,
        sessionId: data.sessionId,
        timeSplitMap: newTimeMap,
        totalTime: timeSpent,
        sessionEndTime:
          new Date().getTime() +
          (primitiveStorage.getNumber(
            MetaInfoStorageKeys.ServerTimestampDelta
          ) ?? 0),
        sessionStartTime: startTime,
      });
    if (sendEventToMixpanel)
      AnalyticsManager.logEvent({
        eventType: EventEnum.SessionDetails,
        eventName: 'Screen vs time map',
        properties: { timeProperties },
      });
  }
};
