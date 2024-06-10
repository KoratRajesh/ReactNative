import { AnalyticsManager } from '@managers';
import { Platform } from 'react-native';
import * as Application from 'expo-application';
import DeviceInfo from 'react-native-device-info';

interface Args {
  authToken?: string;
  media?: boolean;
}

const getHeaders = ({ authToken, media }: Args = {}) => {
  const deviceId = DeviceInfo.getDeviceId();
  const headers: Record<string, string> = {
    'Content-Type': !media ? 'application/json' : 'multipart/form-data',
    session_id: AnalyticsManager.sessionId ?? '',
    'schmze-app-session-id': AnalyticsManager.sessionId ?? '',
    'schmze-app-platform': Platform.OS === 'ios' ? 'ios' : 'android',
    'schmze-app-version': Application.nativeApplicationVersion ?? '',
    'schmze-app-device-id': deviceId,
  };

  if (authToken) {
    headers['Authorization'] = authToken;
  }

  return headers;
};

export default getHeaders;
