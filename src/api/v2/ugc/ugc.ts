import { fetcher, getHeaders } from '../../utils';

import { transformTagsData } from './utils';

import type {
  DeleteMemePayload,
  DeleteMemeResponse,
  FetchMemeResponse,
  FetchMyMemesPayload,
  FetchTagsPayload,
  FetchTagsResponse,
  SearchHandleNamePayload,
  SearchHandleNameResponse,
  SearchTagsPayload,
  SearchTagsResponse,
  UploadMemePayload,
  UploadMemeResponse,
} from './types';
import transformUgcMemes from './utils/transformUgcMemes';

const PATH_PREFIX = '/v2/ugc';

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
    memes: transformUgcMemes(data.data),
  };
};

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
