import { fetcher, getHeaders } from '../../utils';
import {
  GetUGCProfileAPIPayload,
  GetUGCProfileAPIResponse,
  GetUGCTagsAPIPayload,
  GetUGCTagsAPIResponse,
  UpdateUGCProfileAPIPayload,
  UpdateUGCProfileAPIResponse,
} from './types';
import {
  transformUgcProfile,
  transformUgcTags,
  transformUpdateProfilePayload,
} from './utils';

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

export const fetchUgcProfile = async ({
  authToken,
}: GetUGCProfileAPIPayload) => {
  const { data } = await fetcher<GetUGCProfileAPIResponse>(
    `${PATH_PREFIX}/user/profile/me`,
    {
      headers: getHeaders({ authToken }),
    }
  );
  return { ugcUser: transformUgcProfile(data.ugc_user) };
};

export const updateUgcProfile = async ({
  authToken,
  payload,
}: UpdateUGCProfileAPIPayload) => {
  const rawPayload = transformUpdateProfilePayload(payload);
  const data = await fetcher<UpdateUGCProfileAPIResponse>(
    `${PATH_PREFIX}/user/profile/me`,
    {
      headers: getHeaders({ authToken }),
      method: 'POST',
      body: JSON.stringify(rawPayload),
    }
  );
  return data;
};
