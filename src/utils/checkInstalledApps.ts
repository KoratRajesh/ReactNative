import { AnalyticsManager, EventEnum } from '@managers';
import { Linking, Platform } from 'react-native';

import SharedGroupPreferences from 'react-native-shared-group-preferences';
import { primitiveStorage } from '@storage';

const MS_IN_HOUR = 3600000;
const MS_IN_ONE_MONTH = 30 * 24 * MS_IN_HOUR;
const STORAGE_KEY = 'installedAppsTimestampv3';

const APP_CONFIG = {
  bumble: { ios: 'bumble://', android: 'com.bumble.app' },
  hinge: { ios: 'hinge://', android: 'co.hinge.app' },
  tinder: { ios: 'tinder://', android: 'com.tinder' },
  boo: { ios: 'enterprises.dating.boo://', android: 'enterprises.dating.boo' },
  trulymadly: { ios: 'trulymadly://', android: 'com.trulymadly.android.app' },
  jalebi: { ios: 'jalebi://', android: 'com.leh.app' },
  okcupid: { ios: 'okcupid://', android: 'com.okcupid.okcupid' },
  aisle: { ios: 'aisle://', android: 'com.aisle.app' },
  happn: { ios: 'hppn://', android: 'com.ftw_and_co.happn' },
  arike: { ios: 'arike://', android: 'com.arike.app' },
  neetho: { ios: 'neetho://', android: 'com.neetho.app' },
  anbe: { ios: 'anbe://', android: 'com.anbe.app' },
  neene: { ios: 'neene://', android: 'com.neene.app' },
  netflix: { ios: 'nflx://', android: 'com.netflix.mediaclient' },
  cred: { ios: 'cred://', android: 'com.dreamplug.androidapp' },
  jeevansathi: {
    ios: 'fb812987352055015://',
    android: 'com.jeevansathi.android',
  },
  groww: { ios: 'com.nextbillion.groww://', android: 'com.nextbillion.groww' },
  kite: { ios: 'kite://', android: 'com.zerodha.kite3' },
  newme: { ios: 'com.newme.mobile://', android: 'com.newme.mobile' },
  snitch: { ios: 'snitch://', android: 'co.shopney.snitch' },
  urbanclap: { ios: 'urbanclap://', android: 'com.urbanclap.urbanclap' },
  dream11: {
    ios: 'dream11://',
    android: 'com.dream11.fantasy.cricket.football.kabaddi',
  },
  spotify: { ios: 'spotify://', android: 'com.spotify.music' },
  josh: { ios: 'josh://', android: 'com.eterno.shortvideos' },
  moj: { ios: 'fb643944182870605://', android: 'in.mohalla.video' },
  sharechat: { ios: 'sharechat://', android: 'in.mohalla.sharechat' },
  badoo: { ios: 'bds://', android: 'com.badoo.mobile' },
  meesho: { ios: 'amzn-com.meesho.Meesho://', android: 'com.meesho.supply' },
  myntra: { ios: 'myntra://', android: 'com.myntra.android' },
  flipkart: { ios: 'flipkart://', android: 'com.flipkart.android' },
  amazon: {
    ios: 'com.amazon.mobile.shopping://',
    android: 'in.amazon.mShop.android.shopping',
  },
  // snapchat: { ios: 'snapchat://', android: 'com.snapchat.android' },
  // reddit: { ios: 'reddit://', android: 'com.reddit.frontpage' },
  // rumik: { ios: 'rumik://', android: 'ai.rumik.ira.twa' },
  // characterAi: {
  //   ios: '',
  //   android: 'ai.character.app',
  // },
  // mello: { ios: 'mello://', android: 'com.ajitpol.indiancharai' },
};

const checkAppInstalled = async (app: string): Promise<boolean> => {
  const config = APP_CONFIG[app];
  if (!config) return false;

  if (Platform.OS === 'ios') {
    if (config.ios === '') {
      return false;
    }
    return await Linking.canOpenURL(config.ios);
  } else {
    try {
      await SharedGroupPreferences.isAppInstalledAndroid(config.android);
      return true;
    } catch {
      return false;
    }
  }
};

const checkInstalledApps = async (): Promise<string[]> => {
  const lastStorageTime = primitiveStorage.getNumber(STORAGE_KEY) ?? 0;
  const shouldRefresh =
    !lastStorageTime || Date.now() - lastStorageTime > MS_IN_ONE_MONTH;

  if (shouldRefresh) {
    primitiveStorage.set(STORAGE_KEY, Date.now());
  }

  const installedApps = [] as string[];

  try {
    for (const app of Object.keys(APP_CONFIG)) {
      if (await checkAppInstalled(app)) {
        installedApps.push(app);
      }
    }
  } catch (e) {
    console.error('Error checking installed apps:', e);
  }

  if (shouldRefresh) {
    AnalyticsManager.logEvent({
      eventType: EventEnum.AppInfo,
      eventName: 'Installed Apps',
      properties: { apps: installedApps },
    });
  }

  return installedApps;
};

const checkHasDatingApps = async (): Promise<boolean> => {
  const list = [
    'bumble',
    'hinge',
    'tinder',
    'boo',
    'trulymadly',
    'okcupid',
    'aisle',
    'happn',
    'arike',
    'neetho',
    'anbe',
    'neene',
    'badoo',
    'jalebi',
  ];

  for (const app of list) {
    if (await checkAppInstalled(app)) {
      return true;
    }
  }
  return false;
};

const checkHasPremiumApps = async (): Promise<boolean> => {
  const list = [
    'netflix',
    'cred',
    'jeevansathi',
    'groww',
    'kite',
    'newme',
    'snitch',
    'urbanclap',
    'dream11',
    'spotify',
    'meesho',
    'myntra',
    'flipkart',
    'amazon',
  ];
  for (const app of list) {
    if (await checkAppInstalled(app)) {
      return true;
    }
  }
  return false;
};

export default checkInstalledApps;

export { checkHasDatingApps, checkHasPremiumApps };
