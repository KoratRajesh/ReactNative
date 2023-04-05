import Constants from 'expo-constants';

const API_ORIGIN: string = Constants.expoConfig?.extra?.apiOrigin;

const fetcher = async <TResponse>(path: RequestInfo, config?: RequestInit) => {
  console.log(API_ORIGIN);
  console.log(Constants.expoConfig?.extra?.gSignInWebClientId);
  const response = await fetch(
    `${'https://viserion.schmooze.tech'}${path}`,
    config
  );
  const parsedResponse = await response.json();

  if (!response.ok) {
    console.log(parsedResponse);
    throw new Error(JSON.stringify(parsedResponse));
  }

  return parsedResponse as TResponse;
};

export default fetcher;
