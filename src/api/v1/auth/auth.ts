import { fetcher } from '../../utils';

import { SignInPayload, SignInRawPayload, SignInResponse } from './types';

const PATH_PREFIX = '/v1/auth';

/**
 * @description
 * Used to obtain auth token from the backend (for use in other network requests).
 *
 * @endpoint `/v1/auth/login/v2`
 */
export const signIn = async ({ abortSignal, ...payload }: SignInPayload) => {
  // Transform the source data into back-end compliant format.
  const rawPayload: SignInRawPayload = {
    device_key: payload.deviceKey,
    firebase_id: payload.firebaseId,
    id_token: payload.idToken,
    platform: payload.platform,
  };

  if (payload.phoneNumber) {
    rawPayload['phone_no'] = payload.phoneNumber;
  }

  const { data } = await fetcher<SignInResponse>(`${PATH_PREFIX}/login/v2`, {
    body: JSON.stringify(rawPayload),
    method: 'POST',
    signal: abortSignal,
  });

  return {
    authToken: data.auth_token,
    userId: data.user_id,
    isOnboardingComplete: data.is_complete,
  };
};
