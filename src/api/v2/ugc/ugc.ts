import { fetcher, getHeaders } from '../../utils';

import { transformMemeOfficerData, transformTagsData } from './utils';
import type {
  FetchMemeOfficerCardResponse,
  FetchTagsPayload,
  FetchTagsResponse,
  SearchTagsPayload,
  SearchTagsResponse,
  UploadMemePayload,
  UploadMemeResponse,
  FetchMemeOfficerCardPayload,
  SearchHandleNameResponse,
  SearchHandleNamePayload,
  FetchMyMemesPayload,
  FetchMemeResponse,
  DeleteMemePayload,
  DeleteMemeResponse,
} from './types';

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

/**
 * @description
 * Used to fetch memes for the user.
 *
 * @endpoint `/v2/ugc/memes/tags/search?q=query&limit=10`
 *
 * @param {string} data.authToken - Auth token provided at the time of signing in.
 */

export const searchTags = async ({
  authToken,
  query,
  limit,
  abortSignal,
}: SearchTagsPayload) => {
  const { data } = await fetcher<SearchTagsResponse>(
    `${PATH_PREFIX}/memes/tags/search?q=${query}&limit=${limit}`,
    {
      method: 'GET',
      headers: getHeaders({ authToken }),
      signal: abortSignal,
    }
  );
  return data;
};

/**
 * @description
 * Used to publish memes for ugc.
 *
 * @endpoint `/v2/ugc/memes/tags/upload`
 *
 * @param {string} data.authToken - Auth token provided at the time of signing in.
 */

export const uploadMemes = async ({
  authToken,
  payload,
  abortSignal,
}: UploadMemePayload) => {
  const data = await fetcher<UploadMemeResponse>(
    `${PATH_PREFIX}/memes/upload`,
    {
      method: 'POST',
      body: JSON.stringify(payload),
      headers: getHeaders({ authToken }),
      signal: abortSignal,
    }
  );
  return data;
};

/**
 * @description
 * Fetch meme-officer-card.
 *
 * @endpoint `/v2/ugc/memes/meme-officer-card`
 *
 * @param {string} data.authToken - Auth token provided at the time of signing in.
 */

export const fetchMemeOfficerCard = async ({
  authToken,
  abortSignal,
}: FetchMemeOfficerCardPayload) => {
  const { data } = await fetcher<FetchMemeOfficerCardResponse>(
    `${PATH_PREFIX}/memes/meme-officer-card`,
    {
      method: 'GET',
      headers: getHeaders({ authToken }),
      signal: abortSignal,
    }
  );
  return transformMemeOfficerData(data);
};

/**
 * @description
 * Fetch user memes.
 *
 * @endpoint `/v2/ugc/memes/me`
 *
 * @param {string} data.authToken - Auth token provided at the time of signing in.
 */

export const searchHandleName = async ({
  authToken,
  abortSignal,
  query,
}: SearchHandleNamePayload) => {
  const { data } = await fetcher<SearchHandleNameResponse>(
    `${PATH_PREFIX}/users/handle_name/search?q=${query}`,
    {
      method: 'GET',
      headers: getHeaders({ authToken }),
      signal: abortSignal,
    }
  );
  return data;
};

export const fetchMyMemes = async ({
  authToken,
  offset,
  limit,
  abortSignal,
}: FetchMyMemesPayload) => {
  const data = await fetcher<FetchMemeResponse>(
    `${PATH_PREFIX}/memes/me?offset=${offset}&limit=${limit}`,
    {
      method: 'GET',
      headers: getHeaders({ authToken }),
      signal: abortSignal,
    }
  );
  return {
    memes: data.data.map((meme) => {
      return {
        ugcMemeId: meme.ugc_meme_id,
        postId: meme.post_id,
        url: meme.url,
        shareUrl: meme.share_url,
        type: meme.type,
        swipes: meme.swipes,
        state: meme.state,
        rejectedReasons: meme.rejected_reasons,
      };
    }),
  };
};

export const deleteUgcMemes = async ({
  authToken,
  id,
  abortSignal,
}: DeleteMemePayload) => {
  const data = await fetcher<DeleteMemeResponse>(
    `${PATH_PREFIX}/memes/me/${id}`,
    {
      method: 'DELETE',
      headers: getHeaders({ authToken }),
      signal: abortSignal,
    }
  );
  return data;
};
