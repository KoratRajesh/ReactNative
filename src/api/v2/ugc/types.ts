import { Tag_Raw, UgcMemeRaw } from '@types';

export interface FetchTagsResponse {
  success: boolean;
  data: Tag_Raw[];
}

export interface FetchTagsPayload {
  abortSignal?: AbortSignal;
  authToken: string;
}

export type SearchTagsPayload = {
  abortSignal?: AbortSignal;
  authToken: string;
  query: string;
  limit: number;
};

export type SearchTag = {
  id: number;
  name: string;
  type: number;
  type_meta: string;
};
type Tag = SearchTag;

export type SearchTagsResponse = {
  success: boolean;
  data: Tag[];
};

export interface UserMeme {
  tags: Tag[];
  type: string;
  url: string;
  cloudinary_public_id?: string;
}

export interface SearchHandleNamePayload {
  abortSignal?: AbortSignal;
  authToken: string;
  query: string;
}

export interface SearchHandleNameResponse {
  success: boolean;
  data: boolean;
}

export type FetchMyMemesPayload = {
  abortSignal?: AbortSignal;
  authToken: string;
  offset: number;
  limit: number;
};
export interface FetchMemeResponse {
  success: boolean;
  data: UgcMemeRaw[];
}
