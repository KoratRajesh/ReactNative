import * as Application from 'expo-application';

import { AnalyticsManager } from '@managers';
import Constants from 'expo-constants';
import { Platform } from 'react-native';

const getCommonHeaders = () => {
  const headers: Record<string, string> = {
    'schmze-app-session-id': AnalyticsManager.sessionId ?? '',
    'schmze-app-platform': Platform.OS === 'ios' ? 'ios' : 'android',
    'schmze-app-version':
      (Application.nativeApplicationVersion ?? '') +
      Constants.expoConfig?.extra?.otaVersion,
    'schmze-app-device-id': AnalyticsManager.deviceKey,
  };

  return headers;
};

export default getCommonHeaders;
