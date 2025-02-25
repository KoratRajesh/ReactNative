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

  const filterMap = {
    All: 'all',
    'Active Today': 'active_today',
    Verified: 'verified_profiles',
    'Dating Intentions': 'with_dating_intentions',
    'Filled bio': 'with_prompts',
    Hometown: 'with_hometown',
    'Religious Belief': 'with_religious_belief',
  };

  // url += `&only_verified_profiles=${onlyVerifiedProfiles}`;
  if (filter != 'All' && filter != null)
    url += `&only_${filterMap[filter]}=true`;
  const response = await fetcher<GetSchmoozedYouAPIResponse>(url, {
    headers: getHeaders({ authToken }),
  });

  const transformedData = transformSchmoozedYouData(response);

  return transformedData;
};

export { getSchmoozedYouBucketedMatches };
