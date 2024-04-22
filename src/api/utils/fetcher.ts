import { keychainStorage, StorageKeys } from '@storage';
import Constants from 'expo-constants';
import remoteConfig from '@react-native-firebase/remote-config';
import { logMessage } from '@embrace-io/react-native';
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
    logMessage('Remote config failed', 'error', { error: e });
  }
  if (baseUrl === '' || !baseUrl || !baseUrl.includes('https://')) {
    baseUrl = API_ORIGIN;
  }
  const apiPath = `${apiOrigin ?? baseUrl}${path}`;
  const response = await fetch(apiPath, config);
  const parsedResponse = await response.json();

  if (response.status === 401 || response.status === 404) {
    throw new Error('Unauthorized');
  }

  if (response.status === 403) {
    await keychainStorage.setItemAsync(StorageKeys.IsBlacklisted, 'true');
    //TODO: Add logout logic
    throw new Error('Blacklisted');
  }

  if (!response.ok) {
    console.log('failed api', parsedResponse);
    throw new Error(JSON.stringify(parsedResponse));
  }

  return parsedResponse as TResponse;
};

export default fetcher;
