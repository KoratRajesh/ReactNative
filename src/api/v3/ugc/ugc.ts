import * as ApiTypes from './types';

import { fetcher, getHeaders } from '../../utils';
import {
  transformMemeverseUgcMemes,
  transformProfileUgcMemes,
  transformUgcProfile,
  transformUgcTags,
} from './utils';

import { matchUgcMemesTransformer } from '@api/v2/users/profiles/utils';
import { SingleUploadTag } from './types';

const PATH_PREFIX = '/v3/ugc';
const TAGS_PREFIX = '/v4/ugc';

/**
 * Fetches all user-generated content tags using the provided authentication token.
 *
 * @param {ApiTypes.GetUGCTagsAPIPayload} authToken - the authentication token
 * @return {Promise<{ data: ReturnType<typeof transformUgcTags> }>} the fetched user-generated content tags
 */
export const fetchAllUgcTags = async ({
  authToken,
}: ApiTypes.GetUGCTagsAPIPayload) => {
  const { data } = await fetcher<ApiTypes.GetUGCTagsAPIResponse>(
    `${TAGS_PREFIX}/memes/tags`,
    {
      headers: getHeaders({ authToken }),
    }
  );
  return { data: transformUgcTags(data) };
};

/**
 * Fetches the UGC profile using the provided auth token.
 *
 * @param {ApiTypes.GetUGCProfileAPIPayload} authToken - the authentication token
 * @return {{ ugcUser: type }} the UGC user profile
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
 * Updates the user-generated content (UGC) profile with the provided payload.
 *
 * @param {ApiTypes.UpdateUGCProfileAPIPayload} authToken - The authentication token.
 * @param {ApiTypes.UpdateUGCProfileAPIPayload} payload - The payload for updating the UGC profile.
 * @return {Promise<ApiTypes.CommonSuccessResponse>}
 */
export const updateUgcProfile = async ({
  authToken,
  payload,
}: ApiTypes.UpdateUGCProfileAPIPayload) => {
  const rawPayload = {
    ...(payload.handleName !== undefined && {
      handle_name: payload.handleName,
    }),
    ...(payload.defaultPublishSections !== undefined && {
      default_publish_sections: payload.defaultPublishSections,
    }),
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
 * Deletes UGC memes.
 *
 * @param {ApiTypes.DeleteMemePayload} authToken - user authentication token
 * @return {Promise<ApiTypes.CommonSuccessResponse>}
 */
export const deleteUgcMemes = async ({
  authToken,
  ugc_meme_ids,
}: ApiTypes.DeleteMemePayload) => {
  const data = await fetcher<ApiTypes.CommonSuccessResponse>(
    `${PATH_PREFIX}/user/me/memes/delete/bulk`,
    {
      method: 'POST',
      body: JSON.stringify({ ugc_meme_ids }),
      headers: getHeaders({ authToken }),
    }
  );
  return data;
};

/**
 * Uploads memes using the provided authentication token and payload.
 *
 * @param {ApiTypes.UploadMemePayload} authToken - The authentication token
 * @param {ApiTypes.UploadMemePayload} payload - The payload for uploading memes
 * @return {Promise<ApiTypes.CommonSuccessResponse>}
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
 * Pins a meme on the server using the provided authentication token and payload.
 *
 * @param {ApiTypes.PinUgcMemePayload} authToken - The authentication token.
 * @param {ApiTypes.PinUgcMemePayload} payload - The data payload for pinning the meme.
 * @return {Promise<ApiTypes.CommonSuccessResponse>}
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
 * Fetches UGC memes based on the provided parameters.
 *
 * @param {object} authToken - The authentication token for the request
 * @param {number} limit - The maximum number of memes to fetch
 * @param {number} offset - The offset for paginating through memes
 * @param {string} publishSection - The section to fetch memes from
 * @return {Promise<object>} A Promise that resolves to the transformed UGC memes data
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
 * Asynchronous function to toggle meme publish sections.
 *
 * @param {ApiTypes.TogglePublishSectionsPayload} authToken - The authentication token.
 * @param {ApiTypes.TogglePublishSectionsPayload} publish_sections - The sections to publish.
 * @param {ApiTypes.TogglePublishSectionsPayload} memeId - The ID of the meme.
 * @return {Promise<ApiTypes.CommonSuccessResponse>} The response data.
 */
export const toggleMemePublishSections = async ({
  authToken,
  publish_sections,
  tags,
  memeId,
}: ApiTypes.TogglePublishSectionsPayload) => {
  const payload: {
    publish_sections: typeof publish_sections;
    tags?: SingleUploadTag[];
  } = { publish_sections };
  if (tags && tags.length > 0) {
    payload.tags = tags;
  }
  const data = await fetcher<ApiTypes.CommonSuccessResponse>(
    `${PATH_PREFIX}/user/me/memes/${memeId}`,
    {
      method: 'POST',
      body: JSON.stringify(payload),
      headers: getHeaders({ authToken }),
    }
  );
  return data;
};

/**
 * Fetches UGC memes of another user.
 *
 * @param {ApiTypes.FetchOtherUserUgcMemesPayload} authToken - The authentication token.
 * @return {ApiTypes.FetchOtherUserUgcMemesResponse} The transformed UGC memes data.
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
 * Saves user-generated content share meme interaction.
 *
 * @param {ApiTypes.SaveShareMemeInteractionAPIPayload} data - the payload for saving share meme interaction
 * @return {Promise<void>} Promise that resolves when the interaction is successfully saved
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
    `${PATH_PREFIX}/memes/${data.memeId}/interact/share`,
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

/**
 * Downloads a user-generated content (UGC) meme.
 *
 * @param {ApiTypes.DownloadUgcMemePayload} authToken - user authentication token
 * @return {Promise<void>} undefined
 */
export const downloadUgcMemeInteraction = async ({
  authToken,
  memeId,
}: ApiTypes.DownloadUgcMemePayload) => {
  const { success } = await fetcher<ApiTypes.CommonSuccessResponse>(
    `${PATH_PREFIX}/memes/${memeId}/interact/download`,
    {
      method: 'POST',
      headers: getHeaders({ authToken }),
    }
  );
  if (!success) {
    throw new Error('Failed to download meme');
  }
};

/**
 * Generate a UGC share URL.
 *
 * @param {ApiTypes.ShareUrlAPIPayload} authToken - authentication token
 * @return {Promise<{ shareUrl: string }>} share URL object
 */
export const generateUgcShareUrl = async ({
  authToken,
  postId,
  inviteUrl,
  platformId,
}: ApiTypes.ShareUrlAPIPayload) => {
  const { success, data } = await fetcher<ApiTypes.ShareUrlAPIResponse>(
    `${PATH_PREFIX}/memes/${postId}/generate/share-url`,
    {
      method: 'POST',
      headers: getHeaders({ authToken }),
      body: JSON.stringify({
        invite_url: inviteUrl,
        post_id: postId,
        platform_id: platformId,
      }),
    }
  );
  if (!success) {
    throw new Error('Failed to download meme');
  }
  return { shareUrl: data.share_url };
};

/**
 * Asynchronous function to search for a handle name using the provided authentication token, abort signal, and query.
 *
 * @param {ApiTypes.SearchHandleNamePayload} authToken - The authentication token.
 * @param {ApiTypes.SearchHandleNamePayload} abortSignal - The abort signal.
 * @param {ApiTypes.SearchHandleNamePayload} query - The query for handle name search.
 * @return {Promise<ApiTypes.SearchHandleNameResponse>} The response data of the handle name search.
 */
export const searchHandleName = async ({
  authToken,
  abortSignal,
  query,
}: ApiTypes.SearchHandleNamePayload) => {
  const { data } = await fetcher<ApiTypes.SearchHandleNameResponse>(
    `${PATH_PREFIX}/user/handle-name/search?q=${query}`,
    {
      method: 'GET',
      headers: getHeaders({ authToken }),
      signal: abortSignal,
    }
  );
  return data;
};

/**
 * Asynchronously searches tags based on the provided payload.
 *
 * @param {ApiTypes.SearchTagsPayload} authToken - The authentication token.
 * @return {Promise<ApiTypes.SearchTagsResponse>} The search result data.
 */
export const searchTags = async ({
  authToken,
  query,
  limit,
  abortSignal,
}: ApiTypes.SearchTagsPayload) => {
  const { data } = await fetcher<ApiTypes.SearchTagsResponse>(
    `${PATH_PREFIX}/memes/tags/search?q=${query}&limit=${limit}`,
    {
      method: 'GET',
      headers: getHeaders({ authToken }),
      signal: abortSignal,
    }
  );
  return data;
};
