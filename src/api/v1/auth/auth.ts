import { AnalyticsManager, EventEnum } from '@managers';
import {
  BaseResponse,
  DeleteConnectedAccountsPayload,
  DeleteConnectedAccountsResponse,
  DeleteUserPayload,
  DeleteUserResponse,
  SaveUnderageEmailPayload,
  SignInResponse,
  SignOutPayload,
  SignOutResponse,
} from './types';
import { StorageKeys, primitiveStorage } from '@storage';
import { fetcher, getHeaders } from '../../utils';

import { AdjustAttribution } from 'react-native-adjust';
import { AdjustEventTokenEnum } from '@managers/AnalyticsManager';
import { getDeviceKey } from '@utils';

interface AuthorizeUserPayload {
  idToken: string;
  deviceKey: string;
  firebaseId: string;
  appVersion: string;
  platform: string;
  appleIdToken?: string;
  phoneNumber?: string | null;
  attribution?: AdjustAttribution;
  onboardingFlowInit?: string;
}

const PATH_PREFIX = '/v1/auth';

/**
 * @description
 * Used to obtain auth token from the backend (for use in other network requests).
 *
 * @endpoint `/v1/auth/login/v2`
 */
const signIn = async ({ authToken }) => {
  // Transform the source data into back-end compliant format.

  const { data } = await fetcher<SignInResponse>(`/v3/auth/login`, {
    body: JSON.stringify({}),
    method: 'POST',

    headers: getHeaders({ authToken }),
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
    AnalyticsManager.sendAppEventToAdjust(AdjustEventTokenEnum.LoginSuccessful);
  }

  return {
    authToken: data.auth_token,
    userId: data.user_id,
    isOnboardingComplete: data.profile?.onboarding_status === 'COMPLETED',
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
  }>(`/iam-svc${PATH_PREFIX}/otp/send`, {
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
    `/iam-svc${PATH_PREFIX}/otp/verify?otp=${otp}&contact_no=%2B91${phoneNumber}`,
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

const authorizeUser = async ({
  idToken,
  deviceKey,
  firebaseId,
  appVersion,
  platform,
  appleIdToken,
  phoneNumber,
  attribution,
  onboardingFlowInit,
}: AuthorizeUserPayload) => {
  const body: Record<string, string | AdjustAttribution | undefined> = {
    id_token: idToken,
    device_key: deviceKey,
    firebase_id: firebaseId,
    app_version: appVersion,
    platform,
    apple_id_token: appleIdToken,
  };
  if (phoneNumber) {
    body['phone_no'] = phoneNumber;
  }
  if (attribution) {
    body['adjust_install_attribution'] = attribution;
  }
  if (onboardingFlowInit) {
    body['onboarding_flow_init'] = onboardingFlowInit;
  }
  const response = await fetcher<{
    data: {
      access_token: string;
      access_token_expires_in: number;
      refresh_token: string;
      user_id: number;
      is_new_user_created: boolean;
    };
  }>(`/iam-svc${PATH_PREFIX}/authorize`, {
    body: JSON.stringify(body),
    method: 'POST',
  });
  return {
    authToken: response.data.access_token,
    authTokenExpiresIn: response.data.access_token_expires_in,
    refreshToken: response.data.refresh_token,
    userId: response.data.user_id,
    isNewUserCreated: response.data.is_new_user_created,
  };
};
const rotateRefreshToken = async ({ authToken, refreshToken }) => {
  const isLoggedOut = primitiveStorage.getNumber(
    StorageKeys.Is401BlockedTimestamp
  );
  if (isLoggedOut != undefined) {
    setTimeout(() => {
      primitiveStorage.set(StorageKeys.Is401Blocked, true);
    }, 1000);
    throw new Error('User is logged out');
  }
  const response = await fetcher<{
    data: {
      access_token: string;
      access_token_expires_in: number;
      refresh_token: string;
    };
  }>(`/iam-svc${PATH_PREFIX}/rotate-refresh-tokens`, {
    body: JSON.stringify({
      refresh_token:
        refreshToken.length !== 0
          ? refreshToken
          : primitiveStorage.getString(StorageKeys.RefreshToken),
    }),
    headers: getHeaders({
      authToken:
        authToken.length !== 0
          ? authToken
          : primitiveStorage.getString(StorageKeys.AuthToken),
    }),
    method: 'POST',
  });

  return {
    authToken: response.data.access_token,
    authTokenExpiresIn: response.data.access_token_expires_in,
    refreshToken: response.data.refresh_token,
  };
};

const getNewAuthToken = async ({ authToken }) => {
  const response = await fetcher<{
    data: {
      access_token: string;
      access_token_expires_in: number;
      refresh_token_expires_in: number;
      refresh_token: string;
    };
  }>(`/iam-svc${PATH_PREFIX}/update-access-token`, {
    headers: getHeaders({ authToken }),
    method: 'GET',
  });
  return {
    authToken: response.data.access_token,
    authTokenExpiresIn: response.data.access_token_expires_in,
    refreshToken: response.data.refresh_token,
    refreshTokenExpiresIn: response.data.refresh_token_expires_in,
  };
};

const saveUnderageEmail = async (payload: SaveUnderageEmailPayload) => {
  const response = await fetcher<BaseResponse>(
    `${PATH_PREFIX}/underage/email`,
    {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(payload),
    }
  );

  return response;
};

export {
  authorizeUser,
  deleteConnectedAccounts,
  deleteUser,
  getNewAuthToken,
  rotateRefreshToken,
  saveUnderageEmail,
  sendOtp,
  signIn,
  signOut,
  verifyOtp,
};
