import { MemeOfficerCardRaw, Tag_Raw, UgcMemeRaw } from '@types';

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
export interface UploadMemePayload {
  abortSignal?: AbortSignal;
  authToken: string;
  payload: { user_memes: NewUserMeme[] };
}

export interface UserMeme {
  tags: Tag[];
  type: string;
  url: string;
  cloudinary_public_id?: string;
}
export type SingleUploadTag = {
  id: number;
  name: string;
  type: number;
};
export interface NewUserMeme {
  external_tags: {
    movies: { external_id: number }[];
    tv_shows: { external_id: number }[];
    artists: { external_id: number }[];
  };
  tags: SingleUploadTag[];
  type: string;
  url: string;
  cloudinary_public_id?: string;
}

export interface UploadMemeResponse {
  success: boolean;
}

export interface FetchMemeOfficerCardPayload {
  abortSignal?: AbortSignal;
  authToken: string;
}

export interface FetchMemeOfficerCardResponse {
  success: boolean;
  data: MemeOfficerCardRaw;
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

export type DeleteMemePayload = {
  abortSignal?: AbortSignal;
  authToken: string;
  id: number;
};
export interface DeleteMemeResponse {
  success: boolean;
}
