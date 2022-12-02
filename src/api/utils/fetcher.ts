import Constants from 'expo-constants';

const API_ORIGIN = Constants.expoConfig.extra.apiOrigin;

const fetcher = <TResponse>(path: RequestInfo, config?: RequestInit) =>
  fetch(`${API_ORIGIN}${path}`, config)
    .then((response) => response.json())
    .then((response) => response as TResponse);

export { fetcher };
