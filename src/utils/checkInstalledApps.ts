import { AnalyticsManager, EventEnum } from '@managers';
import { primitiveStorage } from '@storage';
import { Linking, Platform } from 'react-native';
import SharedGroupPreferences from 'react-native-shared-group-preferences';
const checkInstalledApps = async () => {
  const MS_IN_HOUR = 3600000;
  const MS_IN_ONE_WEEK = 30 * 24 * MS_IN_HOUR;
  const storageKey = 'installedAppsTimestampv2';
  const lastStorageTime = primitiveStorage.getNumber(storageKey) ?? 0;

  if (!lastStorageTime || Date.now() - lastStorageTime > MS_IN_ONE_WEEK) {
    primitiveStorage.set(storageKey, Date.now());

    const apps = [
      'bumble',
      'hinge',
      'tinder',
      'boo',
      'trulymadly',
      'jalebi',
      'okcupid',
      'aisle',
      'happn',
      'arike',
      'neetho',
      'anbe',
      'neene',
    ];
    const packageIdMapping = {
      bumble: 'com.bumble.app',
      hinge: 'co.hinge.app',
      tinder: 'com.tinder',
      boo: 'enterprises.dating.boo',
      trulymadly: 'com.trulymadly.android.app',
      jalebi: 'com.leh.app',
      okcupid: 'com.okcupid.okcupid',
      aisle: 'com.aisle.app',
      happn: 'com.ftw_and_co.happn',
      arike: 'com.arike.app',
      neetho: 'com.neetho.app',
      anbe: 'com.anbe.app',
      neene: 'com.neene.app',
    };
    const installedApps = [] as string[];
    try {
      for (const app of apps) {
        if (Platform.OS === 'ios') {
          if (app === 'happn') {
            const canOpen = await Linking.canOpenURL('hppn' + '://');
            if (canOpen) {
              installedApps.push(app);
            }
          } else if (app === 'boo') {
            const canOpen = await Linking.canOpenURL(
              'enterprises.dating.boo' + '://'
            );
            if (canOpen) {
              installedApps.push(app);
            }
          } else {
            const canOpen = await Linking.canOpenURL(app + '://');
            if (canOpen) {
              installedApps.push(app);
            }
          }
        } else {
          try {
            await SharedGroupPreferences.isAppInstalledAndroid(
              packageIdMapping[app]
            );
            installedApps.push(app);
          } catch (e) {
            console.log(e);
          }
        }
      }
    } catch (e) {
      console.log(e);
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
    const apps = [
      'bumble',
      'hinge',
      'tinder',
      'boo',
      'trulymadly',
      'jalebi',
      'okcupid',
      'aisle',
      'happn',
      'arike',
      'neetho',
      'anbe',
      'neene',
    ];
    const packageIdMapping = {
      bumble: 'com.bumble.app',
      hinge: 'co.hinge.app',
      tinder: 'com.tinder',
      boo: 'enterprises.dating.boo',
      trulymadly: 'com.trulymadly.android.app',
      jalebi: 'com.leh.app',
      okcupid: 'com.okcupid.okcupid',
      aisle: 'com.aisle.app',
      happn: 'com.ftw_and_co.happn',
      arike: 'com.arike.app',
      neetho: 'com.neetho.app',
      anbe: 'com.anbe.app',
      neene: 'com.neene.app',
    };
    const installedApps = [] as string[];
    try {
      for (const app of apps) {
        if (Platform.OS === 'ios') {
          if (app === 'happn') {
            const canOpen = await Linking.canOpenURL('hppn' + '://');
            if (canOpen) {
              installedApps.push(app);
            }
          } else if (app === 'boo') {
            const canOpen = await Linking.canOpenURL(
              'enterprises.dating.boo' + '://'
            );
            if (canOpen) {
              installedApps.push(app);
            }
          } else {
            const canOpen = await Linking.canOpenURL(app + '://');
            if (canOpen) {
              installedApps.push(app);
            }
          }
        } else {
          try {
            await SharedGroupPreferences.isAppInstalledAndroid(
              packageIdMapping[app]
            );
            installedApps.push(app);
          } catch (e) {
            console.log(e);
          }
        }
      }
    } catch (e) {
      console.log(e);
    }
    return installedApps;
  }
};

export default checkInstalledApps;
