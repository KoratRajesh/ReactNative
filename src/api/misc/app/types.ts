import {
  AppAssetsData,
  Init_Raw,
  UserAppConfig,
  ReportReasonRaw,
  InitDataPublicRaw,
  InitWatchlistRaw,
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

export interface BingelistsResponse {
  success: boolean;
  data: InitWatchlistRaw[];
}
export interface PublicInitResponse {
  success: boolean;
  data: InitDataPublicRaw;
}

export interface InitResponse {
  success: boolean;
  data: Init_Raw;
}
export interface PostInitResponse {
  success: boolean;
}
