import { fetcher, getHeaders } from '../../utils';

import { transformTagsData } from './utils';
import type { FetchTagsPayload, FetchTagsResponse } from './types';

const PATH_PREFIX = '/v2/ugc';

/**
 * @description
 * Used to obtain tags for ugc
 *
 * @endpoint `/v2/ugc/memes/tags`
 */
export const fetchUgcTags = async ({
  abortSignal,
  authToken,
}: FetchTagsPayload) => {
  const { data } = await fetcher<FetchTagsResponse>(
    `${PATH_PREFIX}/memes/tags`,
    {
      headers: getHeaders({ authToken }),
      signal: abortSignal,
    }
  );

  return transformTagsData(data);
};
