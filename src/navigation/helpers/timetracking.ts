import { TimeTrackerQueryData } from '@hooks';
import { AnalyticsManager, EventEnum } from '@managers';
import { MetaInfoStorageKeys, primitiveStorage } from '@storage';
export type Props = {
  lastScreen: string;
  timeOfLastScreenEnter: number;
};
export const logTimeOnMixpanel = async ({
  lastScreen,
  timeOfLastScreenEnter,
}: Props) => {
  console.log({ timeOfLastScreenEnter });
  const prevData =
    primitiveStorage.getString(MetaInfoStorageKeys.SessionTimeInfo) ?? '{}';
  const data: TimeTrackerQueryData = JSON.parse(prevData);

  const startTime =
    primitiveStorage.getNumber(MetaInfoStorageKeys.SessionStartTime) ?? 0;
  const timeSpent = new Date().getTime() - startTime;
  if (Object.keys(data).length === 0) {
    const timeProperties: TimeTrackerQueryData = {
      latestScreen: lastScreen,
      sessionId: AnalyticsManager.sessionId,
      timeSplitMap: {
        [lastScreen]: timeSpent,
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
};
