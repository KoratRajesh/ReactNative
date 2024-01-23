import { fetcher, getHeaders } from '../../utils';
import {
  DeleteMemePayload,
  DeleteMemeResponse,
  GetUGCProfileAPIPayload,
  GetUGCProfileAPIResponse,
  GetUGCTagsAPIPayload,
  GetUGCTagsAPIResponse,
  UpdateUGCProfileAPIPayload,
  UpdateUGCProfileAPIResponse,
} from './types';
import { transformUgcProfile, transformUgcTags } from './utils';

const PATH_PREFIX = '/v3/ugc';

/**
 * Fetches all UGC tags using the provided authentication token.
 *
 * @param {GetUGCTagsAPIPayload} authToken - The authentication token.
 * @return {Promise<GetUGCTagsAPIResponse>} The UGC tags data after transformations.
 */
export const fetchAllUgcTags = async ({ authToken }: GetUGCTagsAPIPayload) => {
  const { data } = await fetcher<GetUGCTagsAPIResponse>(
    `${PATH_PREFIX}/memes/tags`,
    {
      headers: getHeaders({ authToken }),
    }
  );
  return { data: transformUgcTags(data) };
};

/**
 * Fetches the UGC profile using the provided auth token.
 *
 * @param {GetUGCProfileAPIPayload} authToken - The authentication token
 * @return {GetUGCProfileAPIResponse} The UGC user profile after transformations
 */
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

/**
 * Updates the UGC profile using the provided auth token.
 *
 * @param {UpdateUGCProfileAPIPayload} authToken - The authentication token
 * @return {UpdateUGCProfileAPIResponse} The UGC user profile after transformations
 */
export const updateUgcProfile = async ({
  authToken,
  payload,
}: UpdateUGCProfileAPIPayload) => {
  const rawPayload = {
    default_publish_sections: payload.defaultPublishSections,
  };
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

/**
 * Deletes user-generated content memes.
 *
 * @param {DeleteMemePayload} authToken - The authentication token.
 * @return {Promise<DeleteMemeResponse>} The response data after deleting the memes.
 */
export const deleteUgcMemes = async ({
  authToken,
  ugc_meme_ids,
  abortSignal,
}: DeleteMemePayload) => {
  const data = await fetcher<DeleteMemeResponse>(
    `${PATH_PREFIX}/user/memes/me`,
    {
      method: 'DELETE',
      body: JSON.stringify({ ugc_meme_ids }),
      headers: getHeaders({ authToken }),
      signal: abortSignal,
    }
  );
  return data;
};
