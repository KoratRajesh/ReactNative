import { API_ORIGIN } from '@env';

const fetcher = <TResponse>(path: RequestInfo, config?: RequestInit) =>
  fetch(`${API_ORIGIN}${path}`, config)
    .then((response) => response.json())
    .then((response) => response as { data: TResponse });

export { fetcher };
