import { CamelCasedPropertiesDeep } from 'type-fest';
// --------------- Common Responses ---------------
export interface CommonSuccessResponse {
  success: boolean;
}

export interface UserLocationApiResponse {
  success: boolean;
  data: LocationDataRaw;
}
export interface UserLocationApiPayload {
  payload: {
    location_lat: number;
    location_lon: number;
    is_onboarding: boolean;
  };
  authToken: string;
}
export interface UserMatchLocationApiPayload {
  payload: {
    location_lat: number;
    location_lon: number;
  };
  authToken: string;
}
export interface UserMoveRegionRaw {
  current_city: string;
  match_city: string;
  case: 'TG_TO_TG' | 'TG_TO_NON_TG' | 'NA' | 'IN_TG' | 'NOT_IN_TG';
  is_in_new_city: boolean;
  sub_case: string;
}
export type LocationPromptMetaRaw = {
  header: string;
  body: string;
  highlight_words_header: string[];
  can_deny_match_location: boolean;
};

export interface LocationDataRaw {
  is_schmooze_available: boolean;
  user_moves_region: UserMoveRegionRaw;
  location_prompt_meta: LocationPromptMetaRaw;
}

export type LocationData = CamelCasedPropertiesDeep<LocationDataRaw>;
export type UserMoveRegion = CamelCasedPropertiesDeep<UserMoveRegionRaw>;
export type LocationPromptMeta =
  CamelCasedPropertiesDeep<LocationPromptMetaRaw>;
