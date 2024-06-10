import { AnalyticsManager } from '@managers';
import { Platform } from 'react-native';
import * as Application from 'expo-application';

const getCommonHeaders = () => {
  const headers: Record<string, string> = {
    'schmze-app-session-id': AnalyticsManager.sessionId ?? '',
    'schmze-app-platform': Platform.OS === 'ios' ? 'ios' : 'android',
    'schmze-app-version': Application.nativeApplicationVersion ?? '',
    'schmze-app-device-id': AnalyticsManager.deviceKey,
  };

  return headers;
};

export default getCommonHeaders;
