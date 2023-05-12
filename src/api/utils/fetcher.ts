import Constants from 'expo-constants';

const API_ORIGIN: string = Constants.expoConfig?.extra?.apiOrigin;

const fetcher = async <TResponse>(path: RequestInfo, config?: RequestInit) => {
  console.log({ API_ORIGIN });
  const response = await fetch(`${API_ORIGIN}${path}`, config);
  const parsedResponse = await response.json();

  if (!response.ok) {
    throw new Error(JSON.stringify(parsedResponse));
  }

  return parsedResponse as TResponse;
};

export default fetcher;
