interface BaseAPIPayload {
  authToken: string;
}

export interface SearchLanguagesPayload extends BaseAPIPayload {
  limit: number;
  query: string;
}

export interface SearchLanguagesResponse {
  success: boolean;
  data: { languages: string[] };
}

export interface SearchHometownPayload extends BaseAPIPayload {
  limit: number;
  query: string;
}

export interface SearchHometownResponse {
  success: boolean;
  data: { hometowns: string[] };
}
