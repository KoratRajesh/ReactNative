import { Linking, Platform } from 'react-native';
import messaging from '@react-native-firebase/messaging';
import * as Application from 'expo-application';

import { useAuth } from '@hooks';

import { saveNotificationPreferences } from '@api';

import { PermissionManager } from './types';

interface NotificationPermissionManager extends PermissionManager {
  updatePreferencesOnServer: (params: {
    isNotificationEnabled: boolean;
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
    const currentStatus = await messaging().hasPermission();

    if (currentStatus === messaging.AuthorizationStatus.DENIED) {
      await Linking.openSettings();
      return 'DENIED';
    }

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

  updatePreferencesOnServer: async ({ isNotificationEnabled }) => {
    const authToken = useAuth.getState().token;
    if (!authToken) {
      throw new Error(
        'Updating notification preference: user not authenticated'
      );
    }

    const token = await messaging().getToken();

    const { isSaved } = await saveNotificationPreferences({
      authToken,
      data: {
        isNotificationEnabled,
        fcmToken: token,
        platform: Platform.OS,
        version: Application.nativeApplicationVersion ?? 'VERSION_UNAVAILABLE',
      },
    });

    return { isUpdated: isSaved };
  },
};

export default NotificationManager;
