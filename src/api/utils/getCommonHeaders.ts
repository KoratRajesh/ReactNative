import * as Application from 'expo-application';

import { AnalyticsManager } from '@managers';
import { getDeviceKey } from '@utils';
import Constants from 'expo-constants';
import * as Crypto from 'expo-crypto';
import { Platform } from 'react-native';

const getCommonHeaders = async () => {
  const headers: Record<string, string> = {
    'schmze-app-session-id': AnalyticsManager.sessionId ?? '',
    'schmze-app-platform': Platform.OS === 'ios' ? 'ios' : 'android',
    'schmze-app-version':
      (Application.nativeApplicationVersion ?? '') +
      Constants.expoConfig?.extra?.otaVersion,
    'schmze-app-device-id': AnalyticsManager.deviceKey,
    'schmze-request-id': Crypto.randomUUID(),
  };
  if (headers['schmze-app-device-id'] === '') {
    const { deviceKey } = await getDeviceKey();
    headers['schmze-app-device-id'] = deviceKey;
    AnalyticsManager.deviceKey = deviceKey;
  }
  return headers;
};

export default getCommonHeaders;
