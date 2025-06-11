import * as Application from 'expo-application';

import { AnalyticsManager } from '@managers';
import Constants from 'expo-constants';
import { Platform } from 'react-native';
import { getDeviceKey } from '@utils';

const getCommonHeaders = async () => {
  const headers: Record<string, string> = {
    'schmze-app-session-id': AnalyticsManager.sessionId ?? '',
    'schmze-app-platform': Platform.OS === 'ios' ? 'ios' : 'android',
    'schmze-app-version':
      (Application.nativeApplicationVersion ?? '') +
      Constants.expoConfig?.extra?.otaVersion,
    'schmze-app-device-id': AnalyticsManager.deviceKey,
  };
  if (headers['schmze-app-device-id'] === '') {
    const { deviceKey } = await getDeviceKey();
    headers['schmze-app-device-id'] = deviceKey;
    AnalyticsManager.deviceKey = deviceKey;
  }
  return headers;
};

export default getCommonHeaders;
