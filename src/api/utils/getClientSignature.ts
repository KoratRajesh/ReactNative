import * as Application from 'expo-application';

import { AnalyticsManager } from '@managers';
import Constants from 'expo-constants';
import JWT from 'expo-jwt';
import { Platform } from 'react-native';
import { SupportedAlgorithms } from 'expo-jwt/dist/types/algorithms';

const getClientSignature = (date, requestSignature) => {
  const response = JWT.encode(
    {
      exp: Math.floor(date / 1000) + 30,
      aud: 'schmooze_app',

      app_version:
        (Application.nativeApplicationVersion ?? '') +
        Constants.expoConfig?.extra?.otaVersion,
      app_platform: Platform.OS === 'ios' ? 'ios' : 'android',
      device_id: AnalyticsManager.deviceKey,
      iat: Math.floor(date / 1000),
      request_hash: requestSignature,
    },
    'EVfzVIsOH2r59sz1bAjl55b35oGfFMucLnuUCyMPIJ92hCISmlJu7N8n6YKI80CrtcJKL2bCGq2r1KzzwW50YhXAWRmgonn6T22C9t8JQz5hjZIfhNBcPLyI9J1RVAYE',
    {
      kid: 'kid_v1',
      alg: SupportedAlgorithms.HS256,
    }
  );

  return response;
};

export default getClientSignature;
