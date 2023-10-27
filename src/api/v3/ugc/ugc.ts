import { fetcher, getHeaders } from '../../utils';
import { GetUGCTagsAPIPayload, GetUGCTagsAPIResponse } from './types';
import { transformUgcTags } from './utils';

const PATH_PREFIX = '/v3/ugc';

export const fetchAllUgcTags = async ({ authToken }: GetUGCTagsAPIPayload) => {
  const { data } = await fetcher<GetUGCTagsAPIResponse>(
    `${PATH_PREFIX}/memes/tags`,
    {
      headers: getHeaders({ authToken }),
    }
  );
  return { data: transformUgcTags(data) };
};
