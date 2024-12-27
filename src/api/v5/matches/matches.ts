import type {
  GetSchmoozedYouAPIPayload,
  GetSchmoozedYouAPIResponse,
} from './types';
import { fetcher, getHeaders } from '../../utils';
import { transformSchmoozedYouData } from './utils';

const PATH_PREFIX = '/v5/matches';

const getSchmoozedYouBucketedMatches = async ({
  authToken,
  refresh_buckets,
  is_verification_filter_enabled,
}: GetSchmoozedYouAPIPayload) => {
  // Construct the URL with query parameters
  let url = `${PATH_PREFIX}/schmoozed-you`;
  if (refresh_buckets && refresh_buckets.length > 0) {
    url += '?';
    refresh_buckets.forEach((bucket, index) => {
      url += `refresh_bucket=${bucket}`;
      if (index < refresh_buckets.length - 1) {
        url += '&';
      }
    });
  }

  url += `&is_verification_filter_enabled=${is_verification_filter_enabled}`;

  const response = await fetcher<GetSchmoozedYouAPIResponse>(url, {
    headers: getHeaders({ authToken }),
  });

  const transformedData = transformSchmoozedYouData(response);

  return transformedData;
};

export { getSchmoozedYouBucketedMatches };
