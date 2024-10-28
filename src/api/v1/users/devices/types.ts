import type { PlatformOSType } from 'react-native';

export interface NotificationPreferencePayload {
  abortSignal?: AbortSignal;
  authToken: string;
  data: {
    fcmToken: string;
    isNotificationEnabled: boolean;
    platform: PlatformOSType;
    version: string;
    ios_channel_permissions?: {
      id: string;
      is_notification_on: boolean;
    }[];
  };
}

export interface NotificationPreferenceRawPayload {
  fcm_token: string;
  is_notification_on: boolean;
  platform: string;
  version: string;
  os_version: string;
  ram?: number;
  brand: string;
  device_id: string;
  device_key: string;
  android_channel_permissions?: {
    id: string;
    is_notification_on: boolean;
  }[];
  ios_channel_permissions?: {
    id: string;
    is_notification_on: boolean;
  }[];
}
