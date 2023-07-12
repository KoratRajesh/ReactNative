import Constants from 'expo-constants';

const API_ORIGIN: string = Constants.expoConfig?.extra?.apiOrigin;

const fetcher = async <TResponse>(path: RequestInfo, config?: RequestInit) => {
  const apiPath = `${API_ORIGIN}${path}`;
  console.log({ apiPath });
  const response = await fetch(apiPath, config);
  const parsedResponse = await response.json();

  if (response.status === 401 || response.status === 403) {
    throw new Error('Unauthorized');
  }

  if (!response.ok) {
    console.log('failed api', parsedResponse);
    throw new Error(JSON.stringify(parsedResponse));
  }

  return parsedResponse as TResponse;
};

export default fetcher;
