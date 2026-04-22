import * as Application from 'expo-application';

import { EventEnum, PermissionManager } from './types';
import { PermissionsAndroid, Platform } from 'react-native';

import AnalyticsManager from './AnalyticsManager';
import Constants from 'expo-constants';
import messaging from '@react-native-firebase/messaging';
import { saveNotificationPreferences } from '@api';
import type { NotificationPreferencePayload } from '@api/v1/users/devices/types';
import { primitiveStorage, StorageKeys } from '@storage';

interface NotificationPermissionManager extends PermissionManager {
  debounceSaveNotificationPreferences: (
    payload: NotificationPreferencePayload
  ) => Promise<void>;
  updatePreferencesOnServer: (params: {
    isNotificationEnabled: boolean;
    authToken: string;
    iosPreferences?: { id: string; is_notification_on: boolean }[];
  }) => Promise<{ isUpdated: boolean }>;
  updateNewTokenToServer: (params: {
    authToken: string;
    newToken: string;
  }) => Promise<{ isUpdated: boolean }>;
  timeout: number | null;
}

const NotificationManager: NotificationPermissionManager = {
  timeout: null,
  getPermissionStatus: async () => {
    const status = await messaging().hasPermission();

    switch (status) {
      case messaging.AuthorizationStatus.AUTHORIZED:
        return 'GRANTED';
      case messaging.AuthorizationStatus.DENIED:
        return 'DENIED';
      default:
        return 'NOT_PROMPTED';
    }
  },

  requestPermission: async () => {
    if (Platform.OS === 'ios') {
      const updatedStatus = await messaging().requestPermission();

      switch (updatedStatus) {
        case messaging.AuthorizationStatus.AUTHORIZED:
          return 'GRANTED';
        case messaging.AuthorizationStatus.DENIED:
          return 'DENIED';
        default:
          return 'NOT_PROMPTED';
      }
    } else {
      const status = await PermissionsAndroid.request(
        'android.permission.POST_NOTIFICATIONS'
      );
      if (status === 'granted') {
        return 'GRANTED';
      } else {
        return 'DENIED';
      }
    }
  },

  updatePreferencesOnServer: async ({
    isNotificationEnabled,
    authToken,
    iosPreferences,
  }) => {
    try {
      if (Platform.OS === 'ios') {
        const apnsToken = await messaging().getAPNSToken();
        if (!apnsToken) return { isUpdated: false };
      }
      const token = await messaging().getToken();
      const previousPayload = primitiveStorage.getString(
        StorageKeys.UPDATE_PREFERENCES_ON_SERVER_PAYLOAD_KEY
      );
      const payload = {
        isNotificationEnabled,
        fcmToken: token,
        platform: Platform.OS,
        version:
          (Application.nativeApplicationVersion ?? '') +
          Constants.expoConfig?.extra?.otaVersion,
        ios_channel_permissions: iosPreferences,
      };
      const newPayload = {
        authToken,
        data: payload,
      };
      const payloadString = JSON.stringify(payload);
      if (previousPayload === payloadString) {
        return { isUpdated: false };
      }

      const { isSaved } = await saveNotificationPreferences(newPayload);
      primitiveStorage.set(
        StorageKeys.UPDATE_PREFERENCES_ON_SERVER_PAYLOAD_KEY,
        payloadString
      );
      if (Platform.OS === 'android') {
        AnalyticsManager.setWebengageDeviceOptIn(isNotificationEnabled);
      }
      return { isUpdated: isSaved };
    } catch (error) {
      AnalyticsManager.logEvent({
        eventName: 'FCM Failed',
        eventType: EventEnum.CustomEvent,
        properties: {
          error: error.toString(),
        },
      });
      return { isUpdated: false };
    }
  },
  updateNewTokenToServer: async ({ authToken, newToken }) => {
    const status = await NotificationManager.getPermissionStatus();
    try {
      const previousToken = primitiveStorage.getString(StorageKeys.FCMToken);
      if (previousToken !== newToken) {
        primitiveStorage.set(StorageKeys.FCMToken, newToken);
        const { isSaved } = await saveNotificationPreferences({
          authToken,
          data: {
            isNotificationEnabled: status === 'GRANTED',
            fcmToken: newToken,
            platform: Platform.OS,
            version:
              (Application.nativeApplicationVersion ?? '') +
              Constants.expoConfig?.extra?.otaVersion,
          },
        });
        return { isUpdated: isSaved };
      }
      return { isUpdated: false };
    } catch (e) {
      AnalyticsManager.logEvent({
        eventName: 'FCM Failed',
        eventType: EventEnum.CustomEvent,
        properties: {
          error: e.toString(),
        },
      });
      return { isUpdated: false };
    }
  },
};

export default NotificationManager;
