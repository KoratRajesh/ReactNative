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
