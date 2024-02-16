import { CamelCasedPropertiesDeep } from 'type-fest';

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
export interface UserMoveRegionRaw {
  current_city: string;
  match_city: string;
  case: 'TG_TO_TG' | 'TG_TO_NON_TG' | 'NA' | 'IN_TG' | 'NOT_IN_TG';
  is_in_new_city: boolean;
  sub_case: string;
  header: string;
  body: string;
  highlight_words_header: string[];
}

export interface LocationDataRaw {
  user_moves_region: UserMoveRegionRaw;
}

export type LocationData = CamelCasedPropertiesDeep<LocationDataRaw>;

export type UserMoveRegion = CamelCasedPropertiesDeep<UserMoveRegionRaw>;
