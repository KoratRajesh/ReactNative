import { fetcher, getHeaders } from '../../../utils';

import {
  NotificationPreferencePayload,
  NotificationPreferenceRawPayload,
} from './types';

const PATH_PREFIX = '/v2/users/devices';

/**
 * @description
 * Saves notification preferences on the server to enable/disable push notifications.
 *
 * @endpoint `/v1/notification/devices/register/onesignal`
 */
const saveNotificationPreferences = async ({
  abortSignal,
  authToken,
  data,
}: NotificationPreferencePayload) => {
  const rawPayload: NotificationPreferenceRawPayload = {
    fcm_token: data.fcmToken,
    is_notification_on: data.isNotificationEnabled,
    platform: data.platform,
    version: data.version,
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
