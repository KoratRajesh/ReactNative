import { UserMoveRegionRaw } from '@api/v2/users/profiles/types';
import { CamelCasedPropertiesDeep } from 'type-fest';

export interface UserLocationApiResponse {
  success: boolean;
  data: LocationDataRaw;
}
export interface UserLocationApiPayload {
  payload: {
    location_lat: number;
    location_lon: number;
  };
  authToken: string;
}

export interface LocationDataRaw {
  user_moves_region: UserMoveRegionRaw;
  schmooze_region_details: SchmoozeRegionDetailsRaw;
}

export interface SchmoozeRegionDetailsRaw {
  region_type: 'TG' | 'NON_TG' | 'LV_TG';
  header: string;
  body: string;
}

export type SchmoozeRegionDetails =
  CamelCasedPropertiesDeep<SchmoozeRegionDetailsRaw>;

export type LocationData = CamelCasedPropertiesDeep<LocationDataRaw>;
