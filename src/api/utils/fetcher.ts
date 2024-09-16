import { keychainStorage, primitiveStorage, StorageKeys } from '@storage';
import Constants from 'expo-constants';
import remoteConfig from '@react-native-firebase/remote-config';
import getCommonHeaders from './getCommonHeaders';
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
  const apiPath = `${apiOrigin ?? baseUrl}${path}`;

  const reqHeaders = { ...getCommonHeaders(), ...(config?.headers || {}) };

  const response = await fetch(apiPath, { ...config, headers: reqHeaders });
  const parsedResponse = await response.json();

  if (response.status === 401) {
    primitiveStorage.set(StorageKeys.Is401Blocked, true);
    throw new Error('Unauthorized');
  }

  if (response.status === 404) {
    throw new Error('Unauthorized');
  }

  if (response.status === 403) {
    await keychainStorage.setItemAsync(StorageKeys.IsBlacklisted, 'true');
    primitiveStorage.set(StorageKeys.IsAssasinBlocked, true);
    //TODO: Add logout logic
    throw new Error('Blacklisted');
  }

  if (!response.ok) {
    const readableLlogs = JSON.stringify(parsedResponse, null, 2);
    console.log(`failed api ${apiPath}`, readableLlogs);
    throw new Error(readableLlogs);
  }

  return parsedResponse as TResponse;
};

export default fetcher;
