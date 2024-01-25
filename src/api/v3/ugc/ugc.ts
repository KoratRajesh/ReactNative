import { fetcher, getHeaders } from '../../utils';
import * as ApiTypes from './types';
import { transformUgcProfile, transformUgcTags } from './utils';

const PATH_PREFIX = '/v3/ugc';

/**
 * Fetches all UGC tags using the provided authentication token.
 *
 * @param {ApiTypes.GetUGCTagsAPIPayload} authToken - The authentication token.
 * @return {Promise<ApiTypes.GetUGCTagsAPIResponse>} The UGC tags data after transformations.
 */
export const fetchAllUgcTags = async ({
  authToken,
}: ApiTypes.GetUGCTagsAPIPayload) => {
  const { data } = await fetcher<ApiTypes.GetUGCTagsAPIResponse>(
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
 * @param {ApiTypes.GetUGCProfileAPIPayload} authToken - The authentication token
 * @return {ApiTypes.GetUGCProfileAPIResponse} The UGC user profile after transformations
 */
export const fetchUgcProfile = async ({
  authToken,
}: ApiTypes.GetUGCProfileAPIPayload) => {
  const { data } = await fetcher<ApiTypes.GetUGCProfileAPIResponse>(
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
 * @param {ApiTypes.UpdateUGCProfileAPIPayload} authToken - The authentication token
 * @return {ApiTypes.UpdateUGCProfileAPIResponse} The UGC user profile after transformations
 */
export const updateUgcProfile = async ({
  authToken,
  payload,
}: ApiTypes.UpdateUGCProfileAPIPayload) => {
  const rawPayload = {
    default_publish_sections: payload.defaultPublishSections,
  };
  const data = await fetcher<ApiTypes.UpdateUGCProfileAPIResponse>(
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
 * @param {ApiTypes.DeleteMemePayload} authToken - The authentication token.
 * @return {Promise<ApiTypes.DeleteMemeResponse>} The response data after deleting the memes.
 */
export const deleteUgcMemes = async ({
  authToken,
  ugc_meme_ids,
}: ApiTypes.DeleteMemePayload) => {
  const data = await fetcher<ApiTypes.DeleteMemeResponse>(
    `${PATH_PREFIX}/user/memes/me`,
    {
      method: 'DELETE',
      body: JSON.stringify({ ugc_meme_ids }),
      headers: getHeaders({ authToken }),
    }
  );
  return data;
};

/**
 * Uploads memes using the provided auth token and payload.
 *
 * @param {ApiTypes.UploadMemePayload} authToken - The authentication token
 * @return {Promise<ApiTypes.UploadMemeResponse>} The response from the upload
 */
export const uploadMemes = async ({
  authToken,
  payload,
}: ApiTypes.UploadMemePayload) => {
  const data = await fetcher<ApiTypes.CommonSuccessResponse>(
    `${PATH_PREFIX}/user/memes/me/upload`,
    {
      method: 'POST',
      body: JSON.stringify(payload),
      headers: getHeaders({ authToken }),
    }
  );
  return data;
};

export const pinMemeOnServer = async ({
  authToken,
  payload,
}: ApiTypes.PinUgcMemePayload) => {
  const data = await fetcher<ApiTypes.CommonSuccessResponse>(
    `${PATH_PREFIX}/user/memes/me/pin/update`,
    {
      method: 'POST',
      body: JSON.stringify(payload),
      headers: getHeaders({ authToken }),
    }
  );
  return data;
};
