import DeviceInfo from 'react-native-device-info';
import { fetcher, getHeaders } from '../../../utils';

import {
  NotificationPreferencePayload,
  NotificationPreferenceRawPayload,
} from './types';
import { getDeviceKey } from '@utils';
import notifee from '@notifee/react-native';

const PATH_PREFIX = '/v2/users/devices';

const saveNotificationPreferences = async ({
  abortSignal,
  authToken,
  data,
}: NotificationPreferencePayload) => {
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
    android_channel_permissions: channelMapping,
  };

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
};

export { saveNotificationPreferences };
