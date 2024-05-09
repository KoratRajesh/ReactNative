import { AnalyticsManager, EventEnum } from '@managers';
import { primitiveStorage } from '@storage';
import { Linking, Platform } from 'react-native';
import SharedGroupPreferences from 'react-native-shared-group-preferences';
const checkInstalledApps = async () => {
  const MS_IN_HOUR = 3600000;
  const MS_IN_ONE_WEEK = 30 * 24 * MS_IN_HOUR;
  const lastStorageTime =
    primitiveStorage.getNumber('installedAppsTimestamp') ?? 0;

  if (!lastStorageTime || Date.now() - lastStorageTime > MS_IN_ONE_WEEK) {
    primitiveStorage.set('installedAppsTimestamp', Date.now());

    const apps = ['bumble', 'hinge', 'tinder'];
    const installedApps = [] as string[];

    for (const app of apps) {
      if (Platform.OS === 'android' && app === 'bumble') {
        try {
          await SharedGroupPreferences.isAppInstalledAndroid('com.bumble.app');
          installedApps.push(app);
        } catch (err) {
          console.log('not installed');
        }
      } else {
        const canOpen = await Linking.canOpenURL(app + '://');
        if (canOpen) {
          installedApps.push(app);
        }
      }
    }

    AnalyticsManager.logEvent({
      eventType: EventEnum.AppInfo,
      eventName: 'Installed Apps',
      properties: {
        apps: installedApps,
      },
    });
    return installedApps;
  } else {
    const apps = ['bumble', 'hinge', 'tinder'];
    const installedApps = [] as string[];

    for (const app of apps) {
      if (Platform.OS === 'android' && app === 'bumble') {
        try {
          await SharedGroupPreferences.isAppInstalledAndroid('com.bumble.app');
          installedApps.push(app);
        } catch (err) {
          console.log('not installed');
        }
      } else {
        const canOpen = await Linking.canOpenURL(app + '://');
        if (canOpen) {
          installedApps.push(app);
        }
      }
    }
    return installedApps;
  }
};

export default checkInstalledApps;
