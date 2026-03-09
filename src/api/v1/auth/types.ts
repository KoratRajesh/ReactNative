import { DeleteAccountPayload } from '../../v2/auth/types';
import type { PlatformOSType } from 'react-native';

export interface SignInPayload {
  /**
   * Unique identifier for a device secured in device's Keychain. For iOS, this value
   * corresponds to `identifierForVendor` and for Android, this value corresponds to
   * `Android ID`.
   */
  deviceKey: string;

  /** UID of the user obtained from Firebase Auth. */
  firebaseId: string;

  /** ID Token obtained from Firebase Auth. */
  idToken: string;

  /** Phone number of the user if logged in via phone number and OTP. */
  phoneNumber?: string | null;

  /** OS of the device on which the app is running. */
  platform: PlatformOSType;

  appleIdToken?: string;

  abortSignal?: AbortSignal;
}

export interface SignInRawPayload {
  device_key: string;
  firebase_id: string;
  id_token: string;
  phone_no?: string;
  platform: PlatformOSType;
  apple_id_token?: string;
  app_version?: string;
}

export interface SignInResponse {
  data: {
    auth_token: string;
    is_complete: boolean;
    user_id: number;
    profile?: {
      is_whitelisted_user?: boolean;
      onboarding_status?: string;
    };
  };
}

export interface SignOutPayload {
  abortSignal?: AbortSignal;
  authToken: string;
  deviceKey: string;
}

export interface SignOutResponse {
  success: boolean;
}

export interface DeleteUserPayload {
  abortSignal?: AbortSignal;
  authToken: string;
  moreText?: string;
  reason: string;
}

export interface DeleteUserResponse {
  success: boolean;
}

export type DeleteConnectedAccountsPayload = {
  data: {
    user_id: number;
    payload: Omit<DeleteAccountPayload, 'authToken'>;
  }[];
  encrypted_device_id: string;
};
export type DeleteConnectedAccountsResponse = {
  success: boolean;
};
export type GetConnectedAccountsPayload = {
  encrypted_device_id: string;
  provider_meta: string;
  is_apple_login: boolean;
  apple_id_token?: string;
};
export type GetConnectedAccountsResponse = {
  success: boolean;
  data: {
    connected_profiles: ConnectedProfileRaw[];
    old_underage_account_details?: {
      is_old_underage_account?: boolean;
      previous_dob_ts?: string;
      old_user_id?: number;
    };
  };
};

export type OldUnderAgeDetails = {
  isOldUnderageAccount: boolean;
  previousDataTs: string;
};

export interface ConnectedProfileRaw {
  photo_url: string;
  user_login_method: string;
  first_name: string;
  dob_ts: string | null;
  user_id: number;
  active_items: string[];
  days_difference: number;
}

export type ConnectedProfile = {
  photoUrl: string;
  userId: number;
  userLoginMethod: string;
  firstName: string;
  dob: Date;
  activeItems: string[];
  daysDifference: number;
};

export type BaseResponse = {
  success: boolean;
};

export type SaveUnderageEmailPayload = {
  encrypted_email: string;
  encrypted_user_id: string;
};

export enum FlowName {
  DEFAULT = 'DEFAULT',
  LOW_EFFORT = 'LOW_EFFORT',
  EXPLORE_MODE = 'EXPLORE_MODE',
}
