import DeviceInfo from 'react-native-device-info';
import { fetcher, getHeaders } from '../../../utils';

import {
  NotificationPreferencePayload,
  NotificationPreferenceRawPayload,
} from './types';
import { getDeviceKey } from '@utils';
import notifee from '@notifee/react-native';
import { Platform } from 'react-native';

const PATH_PREFIX = '/v2/users/devices';

let lastCallTime = 0;
let lastPayload: string | null = null;
const DEBOUNCE_TIME = 1000; // 1 second

const saveNotificationPreferences = async ({
  abortSignal,
  authToken,
  data,
}: NotificationPreferencePayload) => {
  try {
    if (!authToken) {
      throw new Error('Auth token is required');
    }

    const currentPayload = JSON.stringify(data) + authToken;
    const now = Date.now();

    if (lastPayload === currentPayload && now - lastCallTime < DEBOUNCE_TIME) {
      throw new Error('Duplicate call');
    }

    lastCallTime = now;
    lastPayload = currentPayload;

    const osVersion = DeviceInfo.getSystemVersion();
    const ram = await DeviceInfo.getTotalMemory();
    const deviceId = DeviceInfo.getDeviceId();
    const brand = DeviceInfo.getBrand();
    const { deviceKey } = await getDeviceKey();
    const channels = await notifee.getChannels();
    const channelMapping = channels.map((channel) => {
      return {
        id: channel.id,
        is_notification_on: !channel.blocked,
      };
    });
    const rawPayload: NotificationPreferenceRawPayload = {
      fcm_token: data.fcmToken,
      is_notification_on: data.isNotificationEnabled,
      platform: data.platform,
      version: data.version,
      os_version: osVersion,
      ram,
      brand,
      device_id: deviceId,
      device_key: deviceKey,
    };
    if (Platform.OS === 'android') {
      rawPayload.android_channel_permissions = channelMapping;
    } else {
      rawPayload.ios_channel_permissions = data.ios_channel_permissions;
    }
    const { success } = await fetcher<{ success: boolean }>(
      `${PATH_PREFIX}/register`,
      {
        body: JSON.stringify(rawPayload),
        headers: getHeaders({ authToken }),
        method: 'POST',
        signal: abortSignal,
      }
    );

    return { isSaved: success };
  } catch (err) {
    return { isSaved: false, error: err };
  }
};

export { saveNotificationPreferences };
