import { AnalyticsManager, EventEnum } from '@managers';
import { getDeviceKey } from '@utils';
import { fetcher, getHeaders } from '../../utils';
import * as Application from 'expo-application';
import {
  DeleteConnectedAccountsPayload,
  DeleteConnectedAccountsResponse,
  DeleteUserPayload,
  DeleteUserResponse,
  GetConnectedAccountsPayload,
  GetConnectedAccountsResponse,
  SignInPayload,
  SignInRawPayload,
  SignInResponse,
  SignOutPayload,
  SignOutResponse,
} from './types';
import { transformConnectedAccount } from './utils';

const PATH_PREFIX = '/v1/auth';

/**
 * @description
 * Used to obtain auth token from the backend (for use in other network requests).
 *
 * @endpoint `/v1/auth/login/v2`
 */
const signIn = async ({ abortSignal, ...payload }: SignInPayload) => {
  // Transform the source data into back-end compliant format.
  const rawPayload: SignInRawPayload = {
    device_key: payload.deviceKey,
    firebase_id: payload.firebaseId,
    id_token: payload.idToken,
    platform: payload.platform,
    apple_id_token: payload.appleIdToken,
    app_version: Application.nativeApplicationVersion ?? 'VERSION_UNAVAILABLE',
  };

  if (payload.phoneNumber) {
    rawPayload['phone_no'] = payload.phoneNumber;
  }

  const { data } = await fetcher<SignInResponse>(`${PATH_PREFIX}/login/v2`, {
    body: JSON.stringify(rawPayload),
    method: 'POST',
    signal: abortSignal,
    headers: getHeaders(),
  });

  if (!data) {
    AnalyticsManager.logEvent({
      eventType: EventEnum.Login,
      eventName: 'Be Login Failed',
    });
  } else {
    AnalyticsManager.logEvent({
      eventType: EventEnum.Login,
      eventName: 'Be Login Successful',
    });
  }

  return {
    authToken: data.auth_token,
    userId: data.user_id,
    isOnboardingComplete: data.is_complete,
    isWhitelistedUser: data.profile?.is_whitelisted_user ?? true,
  };
};

/**
 * @description
 * Invalidates all auth tokens generated previously.
 *
 * @endpoint `/v1/auth/logout`
 */
const signOut = async ({
  abortSignal,
  authToken,
  deviceKey,
}: SignOutPayload) => {
  const { success } = await fetcher<SignOutResponse>(`${PATH_PREFIX}/logout`, {
    headers: getHeaders({ authToken }),
    method: 'POST',
    signal: abortSignal,
    body: JSON.stringify({
      device_key: deviceKey,
    }),
  });

  if (!success) {
    throw new Error('Failed to sign out');
  }
};

/**
 * @description
 * Deletes user's account from the server.
 *
 * @endpoint `/v1/auth/delete`
 */
const deleteUser = async ({
  authToken,
  moreText,
  reason,
}: DeleteUserPayload) => {
  const payload: Record<string, string> = { reason_of_delete: reason };
  if (moreText) {
    payload['more_text'] = moreText;
  }
  const { success } = await fetcher<DeleteUserResponse>(
    `${PATH_PREFIX}/delete`,
    {
      body: JSON.stringify(payload),
      headers: getHeaders({ authToken }),
      method: 'POST',
    }
  );

  if (!success) {
    throw new Error('Failed to delete user');
  }
};

const sendOtp = async ({ phoneNumber, attempt }) => {
  const response = await fetcher<{
    success: boolean;
    data: {
      send_otp_via_firebase: boolean;
    };
  }>(`${PATH_PREFIX}/login/otp/send`, {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify({
      attempt: attempt,
      contact_no: phoneNumber,
      udk: (await getDeviceKey()).deviceKey,
    }),
  });
  return response;
};

const verifyOtp = async ({ otp, phoneNumber }) => {
  const response = await fetcher<{ data: { fb_token: string } }>(
    `${PATH_PREFIX}/login/otp/verify?otp=${otp}&contact_no=%2B91${phoneNumber}`,
    {
      method: 'GET',
      headers: getHeaders(),
    }
  );

  return response;
};

const deleteConnectedAccounts = async ({
  encrypted_device_id,
  data: payload,
}: DeleteConnectedAccountsPayload) => {
  const rawPayload = payload.map((item) => {
    return {
      user_id: item.user_id,
      payload: {
        event: item.payload.event,
        reason: item.payload.reason,
        reason_more_text: item.payload.reasonMoreText,
      },
    };
  });

  const { success } = await fetcher<DeleteConnectedAccountsResponse>(
    `${PATH_PREFIX}/delete/connected-accounts`,
    {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({
        encrypted_device_id,
        data: rawPayload,
      }),
    }
  );

  return success;
};

const getConnectedAccounts = async ({
  encrypted_device_id,
  provider_meta,
}: GetConnectedAccountsPayload) => {
  const { data } = await fetcher<GetConnectedAccountsResponse>(
    `${PATH_PREFIX}/connected-accounts`,
    {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({
        encrypted_device_id,
        provider_meta,
      }),
      // body: JSON.stringify({
      //   provider_meta: '+919878787981',
      //   encrypted_device_id:
      //     '+xSr2Yqvt9iG2NYqiGsZuXGgxdajLnFtk/fkaUvQ2+Am8UGdSs2ImMpPcVkD0tg9',
      // }),
    }
  );

  return data.map((profile) => transformConnectedAccount(profile));
};

export {
  deleteConnectedAccounts,
  deleteUser,
  getConnectedAccounts,
  sendOtp,
  signIn,
  signOut,
  verifyOtp,
};
