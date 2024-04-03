import { Init_Raw, UserAppConfig } from '@types';

interface GetInitPayload {
  authToken: string;
}

interface UpdateInitPayload {
  authToken: string;
  payload: Nullable<Partial<UserAppConfig>>;
  updated_data: Nullable<Partial<UserAppConfig>>;
}

interface InitResponse {
  success: boolean;
  data: Init_Raw;
}
interface PostInitResponse {
  success: boolean;
}

export { InitResponse, GetInitPayload, UpdateInitPayload, PostInitResponse };
