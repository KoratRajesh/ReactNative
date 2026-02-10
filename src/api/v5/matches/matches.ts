import type {
  GetSchmoozedYouAPIPayload,
  GetSchmoozedYouAPIResponse,
} from './types';
import { fetcher, getHeaders } from '../../utils';

import { transformSchmoozedYouData } from './utils';

const PATH_PREFIX = '/v7/matches';

const getSchmoozedYouBucketedMatches = async ({
  authToken,
  filter_chip,
  app_requested_refresh,
  search_after,
  limit,
  bucket,
}: GetSchmoozedYouAPIPayload) => {
  // Construct the URL with query parameters
  let url = `${PATH_PREFIX}/schmoozed-you`;
  let hasQueryParams = false;

  // Helper function to add query parameter
  const addParam = (key: string, value: string | number) => {
    if (!hasQueryParams) {
      url += '?';
      hasQueryParams = true;
    } else {
      url += '&';
    }
    url += `${key}=${value}`;
  };

  if (filter_chip != '' && filter_chip != null)
    addParam('filter_chip', filter_chip);
  if (app_requested_refresh) addParam('app_requested_refresh', 'true');

  // Add pagination parameters
  if (search_after) addParam('search_after', encodeURIComponent(search_after));
  if (limit) addParam('limit', limit);
  if (bucket !== undefined) addParam('bucket', bucket);

  const response = await fetcher<GetSchmoozedYouAPIResponse>(url, {
    headers: getHeaders({ authToken }),
  });

  const transformedData = transformSchmoozedYouData(response);

  return transformedData;
};

export { getSchmoozedYouBucketedMatches };
