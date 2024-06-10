import { AnalyticsManager } from '@managers';
import { Platform } from 'react-native';
import * as Application from 'expo-application';

interface Args {
  authToken?: string;
  media?: boolean;
}

const getHeaders = ({ authToken, media }: Args = {}) => {
  const headers: Record<string, string> = {
    session_id: AnalyticsManager.sessionId ?? '',
    'Content-Type': !media ? 'application/json' : 'multipart/form-data',
    'schmze-app-session-id': AnalyticsManager.sessionId ?? '',
    'schmze-app-platform': Platform.OS === 'ios' ? 'ios' : 'android',
    'schmze-app-version': Application.nativeApplicationVersion ?? '',
    'schmze-app-device-id': AnalyticsManager.deviceKey,
  };

  if (authToken) {
    headers['Authorization'] = authToken;
  }

  return headers;
};

export default getHeaders;
