import { useEffect } from 'react';
import { AnalyticsManager, EventEnum } from '@managers';
import { checkInstalledApps } from '@utils';
import { primitiveStorage } from '@storage';
import useInstalledAppsMutation from './useInstalledAppsMutation';

const STORAGE_KEY = 'installedAppsTimestampv3';
const MS_IN_HOUR = 3600000;
const MS_IN_ONE_MONTH = 30 * 24 * MS_IN_HOUR;

let hasRunInSession = false;

const useCheckInstalledApps = () => {
  const { mutateAsync } = useInstalledAppsMutation({});

  useEffect(() => {
    if (hasRunInSession) return;

    const run = async () => {
      const lastStorageTime = primitiveStorage.getNumber(STORAGE_KEY) ?? 0;
      const shouldRefresh =
        !lastStorageTime || Date.now() - lastStorageTime > MS_IN_ONE_MONTH;

      if (!shouldRefresh) {
        hasRunInSession = true;
        return;
      }

      hasRunInSession = true;
      const installedApps = await checkInstalledApps();

      AnalyticsManager.logEvent({
        eventType: EventEnum.AppInfo,
        eventName: 'Installed Apps',
        properties: { apps: installedApps },
      });

      try {
        await mutateAsync({ installedApps });
        // only set the storage key if the api call was successful
        primitiveStorage.set(STORAGE_KEY, Date.now());
      } catch (e) {
        console.error('error sending installed apps to backend:', e);
      }
    };
    run();
  }, [mutateAsync]);
};

export default useCheckInstalledApps;
