import { NetworkError, NetworkErrorHandler } from '@utils';
import { StorageKeys, keychainStorage, primitiveStorage } from '@storage';

import Constants from 'expo-constants';
import getClientSignature from './getClientSignature';
import getCommonHeaders from './getCommonHeaders';
import remoteConfig from '@react-native-firebase/remote-config';

const API_ORIGIN: string = Constants.expoConfig?.extra?.apiOrigin;

const fetcher = async <TResponse>(
  path: RequestInfo,
  config?: RequestInit,
  apiOrigin?: string
) => {
  let baseUrl = API_ORIGIN;
  try {
    baseUrl = remoteConfig().getString('baseUrl');
  } catch (e) {
    console.log('Remote config failed', 'error', { error: e });
  }
  if (baseUrl === '' || !baseUrl || !baseUrl.includes('https://')) {
    baseUrl = API_ORIGIN;
  }

  baseUrl = 'https://vhagar.schmooze.tech';

  const apiPath = `${apiOrigin ?? baseUrl}${path}`;

  const clientSignature = getClientSignature(apiPath);

  const reqHeaders = {
    ...getCommonHeaders(),
    ...(config?.headers || {}),
    ClientSignature: clientSignature,
  };

  const response = await fetch(apiPath, { ...config, headers: reqHeaders });
  const responseHeaders = response.headers;
  const parsedResponse = await response.json();

  const statusCode = response.status;
  const extraInfo = {};
  if (responseHeaders.has('retry-after')) {
    extraInfo['cause'] = `retry-after-${responseHeaders.get('retry-after')}}`;
  }
  if (response.ok) return parsedResponse as TResponse;

  const errorCodeMapping =
    NetworkErrorHandler.ErrorCodeMapping[statusCode] ?? NetworkError.NoAction;

  if (errorCodeMapping === NetworkError.Logout) {
    primitiveStorage.set(StorageKeys.Is401Blocked, true);
  } else if (errorCodeMapping === NetworkError.Blacklisted) {
    await keychainStorage.setItemAsync(StorageKeys.IsBlacklisted, 'true');
    primitiveStorage.set(StorageKeys.IsAssasinBlocked, true);
  } else if (errorCodeMapping === NetworkError.RotateRefreshToken) {
    primitiveStorage.set(StorageKeys.RotateRefreshToken, true);
  }

  throw new Error(errorCodeMapping, extraInfo);
};

export default fetcher;
