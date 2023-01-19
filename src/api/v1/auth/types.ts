import { PlatformOSType } from 'react-native';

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

  abortSignal?: AbortSignal;
}

export interface SignInRawPayload {
  device_key: string;
  firebase_id: string;
  id_token: string;
  phone_no?: string;
  platform: PlatformOSType;
}

export interface SignInResponse {
  data: {
    auth_token: string;
    is_complete: boolean;
    user_id: number;

    // TODO: Add appropriate type for this field.
    profile: null;
  };
}
