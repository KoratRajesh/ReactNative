import { Platform } from 'react-native';
import messaging from '@react-native-firebase/messaging';
import * as Application from 'expo-application';

import { saveNotificationPreferences } from '@api';

import { EventEnum, PermissionManager } from './types';
import Instabug from 'instabug-reactnative';
import AnalyticsManager from './AnalyticsManager';
import WebEngage from 'react-native-webengage';
interface NotificationPermissionManager extends PermissionManager {
  updatePreferencesOnServer: (params: {
    isNotificationEnabled: boolean;
    authToken: string;
  }) => Promise<{ isUpdated: boolean }>;
}

const NotificationManager: NotificationPermissionManager = {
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
    const updatedStatus = await messaging().requestPermission();

    switch (updatedStatus) {
      case messaging.AuthorizationStatus.AUTHORIZED:
        return 'GRANTED';
      case messaging.AuthorizationStatus.DENIED:
        return 'DENIED';
      default:
        return 'NOT_PROMPTED';
    }
  },

  updatePreferencesOnServer: async ({ isNotificationEnabled, authToken }) => {
    try {
      await messaging().registerDeviceForRemoteMessages();
      const token = await messaging().getToken();
      const { isSaved } = await saveNotificationPreferences({
        authToken,
        data: {
          isNotificationEnabled,
          fcmToken: token,
          platform: Platform.OS,
          version:
            Application.nativeApplicationVersion ?? 'VERSION_UNAVAILABLE',
        },
      });
      const webEngage = new WebEngage();
      if (Platform.OS === 'android') {
        webEngage.user.setDevicePushOptIn(isNotificationEnabled);
      }
      return { isUpdated: isSaved };
    } catch (error) {
      Instabug.logUserEvent('Fcm token failed');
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
};

export default NotificationManager;
