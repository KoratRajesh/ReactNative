import { matchUgcMemesTransformer } from '@api/v2/users/profiles/utils';
import { fetcher, getHeaders } from '../../utils';
import * as ApiTypes from './types';
import {
  transformMemeverseUgcMemes,
  transformProfileUgcMemes,
  transformUgcProfile,
  transformUgcTags,
} from './utils';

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
    `${PATH_PREFIX}/user/me/profile`,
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
 * @return {ApiTypes.CommonSuccessResponse} The UGC user profile after transformations
 */
export const updateUgcProfile = async ({
  authToken,
  payload,
}: ApiTypes.UpdateUGCProfileAPIPayload) => {
  const rawPayload = {
    default_publish_sections: payload.defaultPublishSections,
  };
  const data = await fetcher<ApiTypes.CommonSuccessResponse>(
    `${PATH_PREFIX}/user/me/profile`,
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
 * @return {Promise<ApiTypes.CommonSuccessResponse>} The response data after deleting the memes.
 */
export const deleteUgcMemes = async ({
  authToken,
  ugc_meme_ids,
}: ApiTypes.DeleteMemePayload) => {
  const data = await fetcher<ApiTypes.CommonSuccessResponse>(
    `${PATH_PREFIX}/user/me/memes`,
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
    `${PATH_PREFIX}/user/me/memes/upload`,
    {
      method: 'POST',
      body: JSON.stringify(payload),
      headers: getHeaders({ authToken }),
    }
  );
  return data;
};

/**
 * Pin/UnPin single meme using the provided auth token and meme id.
 *
 * @param {ApiTypes.PinUgcMemePayload} authToken - The authentication token
 * @return {Promise<ApiTypes.CommonSuccessResponse>} The response from the upload
 */
export const pinMemeOnServer = async ({
  authToken,
  payload,
}: ApiTypes.PinUgcMemePayload) => {
  const data = await fetcher<ApiTypes.CommonSuccessResponse>(
    `${PATH_PREFIX}/user/me/memes/pin`,
    {
      method: 'POST',
      body: JSON.stringify(payload),
      headers: getHeaders({ authToken }),
    }
  );
  return data;
};

/**
 * Fetch UGC memes from the server.
 *
 * @param {Object} payload - The payload object containing authToken, limit, offset, and publishSection.
 * @return {Promise} The transformed data containing profileUgcMemes and memeverseUgcMemes.
 */
export const fetchUgcMemes = async ({
  authToken,
  limit,
  offset,
  publishSection,
}: ApiTypes.FetchUgcMemesPayload) => {
  const { data } = await fetcher<ApiTypes.FetchUgcMemesResponse>(
    `${PATH_PREFIX}/user/me/memes/all?limit=${limit}&offset=${offset}&publish_section=${publishSection}`,
    {
      method: 'GET',
      headers: getHeaders({ authToken }),
    }
  );
  const transformedData = {
    profileUgcMemes: {
      totalCount: data.profile_ugc_memes.total_count,
      items: transformProfileUgcMemes(data.profile_ugc_memes.items),
    },
    memeverseUgcMemes: {
      totalCount: data.memeverse_ugc_memes.total_count,
      items: transformMemeverseUgcMemes(data.memeverse_ugc_memes.items),
    },
  };
  return transformedData;
};

/**
 * Fetch UGC memes from the server.
 *
 * @param {Object} payload - The payload object containing authToken, limit, offset, and publishSection.
 * @return {Promise} The transformed data containing profileUgcMemes and memeverseUgcMemes.
 */
export const fetchOtherUserUgcMemes = async ({
  authToken,
  limit,
  offset,
  otherUserId,
}: ApiTypes.FetchOtherUserUgcMemesPayload) => {
  const { data } = await fetcher<ApiTypes.FetchOtherUserUgcMemesResponse>(
    `${PATH_PREFIX}/user/${otherUserId}/memes/all?limit=${limit}&offset=${offset}`,
    {
      method: 'GET',
      headers: getHeaders({ authToken }),
    }
  );
  const transformedData = {
    profileUgcMemes: {
      totalCount: data.profile_ugc_memes.total_count,
      items: matchUgcMemesTransformer(data.profile_ugc_memes.items),
    },
  };
  return transformedData;
};

/**
 * Save user-generated content share meme interaction.
 *
 * @param {ApiTypes.SaveShareMemeInteractionAPIPayload} data - the payload for saving share meme interaction
 * @return {Promise<void>} a promise that resolves when the interaction is saved successfully
 */
export const saveUgcShareMemeInteraction = async ({
  abortSignal,
  authToken,
  ...data
}: ApiTypes.SaveShareMemeInteractionAPIPayload) => {
  const requestBody: ApiTypes.SaveShareMemeInteractionRequestBody = {
    type: data.type,
  };

  if (data.platformName) {
    requestBody.share_platform_name = data.platformName;
  }

  if (data.platformId) {
    requestBody.platform_id = data.platformId;
  }

  if (data.contactList) {
    requestBody.contact_list = data.contactList.map((contact) => {
      return {
        contact_name: contact.contactName,
        contact_no: contact.contactNo,
      };
    });
  }

  if (data.chatroomList) {
    requestBody.chatroom_list = data.chatroomList;
  }

  const response = await fetcher<ApiTypes.CommonSuccessResponse>(
    `${PATH_PREFIX}/memes/interact/share/${data.memeId}`,
    {
      method: 'POST',
      headers: getHeaders({ authToken }),
      body: JSON.stringify(requestBody),
      signal: abortSignal,
    }
  );
  if (!response.success) {
    throw new Error('Failed to share meme');
  }
};
