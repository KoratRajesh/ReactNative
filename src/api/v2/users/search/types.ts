import { CamelCasedPropertiesDeep } from 'type-fest';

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

export type SearchResponseRaw = {
  match_cities: {
    label: string;
    location_lat: number;
    location_lon: number;
  }[];
};
export type SearchResponse = CamelCasedPropertiesDeep<SearchResponseRaw>;

export interface SaveMatchCityPayloadRaw {
  match_location_lat?: number;
  match_location_lon?: number;
  match_city: string;
}
export type SaveMatchCityPayload =
  CamelCasedPropertiesDeep<SaveMatchCityPayloadRaw>;
