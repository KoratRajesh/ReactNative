import type {
  GetSchmoozedYouAPIPayload,
  GetSchmoozedYouAPIResponse,
} from './types';
import { fetcher, getHeaders } from '../../utils';

import { transformSchmoozedYouData } from './utils';

const PATH_PREFIX = '/v6/matches';

const getSchmoozedYouBucketedMatches = async ({
  authToken,
  refresh_buckets,
  // onlyVerifiedProfiles,
  filter,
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

  // url += `&only_verified_profiles=${onlyVerifiedProfiles}`;
  if (filter != '' && filter != null) url += `&${filter}=true`;
  const response = await fetcher<GetSchmoozedYouAPIResponse>(url, {
    headers: getHeaders({ authToken }),
  });

  const transformedData = transformSchmoozedYouData(response);

  return transformedData;
};

export { getSchmoozedYouBucketedMatches };
