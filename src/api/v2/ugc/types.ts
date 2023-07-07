import { Tag_Raw } from '@types';

export interface FetchTagsResponse {
  success: boolean;
  data: Tag_Raw[];
}

export interface FetchTagsPayload {
  abortSignal?: AbortSignal;
  authToken: string;
}
