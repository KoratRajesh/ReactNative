import {
  AppAssetsData,
  Init_Raw,
  UserAppConfig,
  ReportReasonRaw,
} from '@types';

export interface AppAssetsResponse {
  success: boolean;
  data: AppAssetsData;
}

export interface ReportReasonsResponse {
  success: boolean;
  data: ReportReasonRaw[];
}

export interface BasePayload {
  authToken: string;
}

export interface UpdateInitPayload {
  authToken: string;
  payload: Nullable<Partial<UserAppConfig>>;
  updated_data: Nullable<Partial<UserAppConfig>>;
}

export interface InitResponse {
  success: boolean;
  data: Init_Raw;
}
export interface PostInitResponse {
  success: boolean;
}
