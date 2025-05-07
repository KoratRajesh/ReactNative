import { fetcher, getHeaders } from '@api/utils';
import {
  FetchIOSNotifChannelGroupsResponse,
  NotificationChannelRawResponse,
} from './types';
// import { AndroidImportance } from '@notifee/react-native';

const PATH_PREFIX = '/v1/notification';

const sendNotificationReadReceipt = async ({
  authToken,
  campaignCode,
  instanceCode,
  openBy,
}: {
  authToken: string;
  campaignCode: string;
  instanceCode: string;
  openBy: string;
}) => {
  const { success } = await fetcher<{ success: boolean }>(
    `${PATH_PREFIX}/read-receipt`,
    {
      headers: getHeaders({ authToken }),
      method: 'POST',
      body: JSON.stringify({
        campaign_code: campaignCode,
        instance_code: instanceCode,
        open_by: openBy,
      }),
    }
  );
  return success;
};

const fetchIosChannelGroups = async ({ authToken }: { authToken: string }) => {
  const { data } = await fetcher<FetchIOSNotifChannelGroupsResponse>(
    `${PATH_PREFIX}/ios/channel-groups`,
    {
      headers: getHeaders({ authToken }),
    }
  );

  return {
    channelGroups: data.channel_groups.map((group) => {
      return {
        id: group.id,
        name: group.name,
        channels: group.channels.map((channel) => {
          return {
            id: channel.id,
            name: channel.name,
            importance: channel.importance,
            isNotificationOn: channel.is_notification_on,
          };
        }),
      };
    }),
  };
};

const createChannelGroups = async ({ authToken }: { authToken: string }) => {
  const { data } = await fetcher<NotificationChannelRawResponse>(
    `${PATH_PREFIX}/android/channel-groups`,
    {
      headers: getHeaders({ authToken }),
    }
  );
  //TODO fix notifee then revert this
  const importanceMap = {
    HIGH: "HIGH",
    DEFAULT: "DEFAULT",
    LOW: "LOW",
    MIN: "MIN",
    NONE: "NONE",
  };
  /*const importanceMap = {
    HIGH: AndroidImportance.HIGH,
    DEFAULT: AndroidImportance.DEFAULT,
    LOW: AndroidImportance.LOW,
    MIN: AndroidImportance.MIN,
    NONE: AndroidImportance.NONE,
  };*/
  return {
    channelGroups: data.channel_groups.map((group) => {
      return {
        id: group.id,
        name: group.name,
        channels: group.channels.map((channel) => {
          return {
            id: channel.id,
            name: channel.name,
            importance: importanceMap[channel.importance],
          };
        }),
      };
    }),
  };
};

const sendChannelPermissionStatus = async ({
  channelPermissions,
  authToken,
}: {
  channelPermissions: { id: string; isNotificationOn: boolean }[];
  authToken: string;
}) => {
  const success = await fetcher(`${PATH_PREFIX}/android/channel-groups`, {
    headers: getHeaders({ authToken }),
    method: 'POST',
    body: JSON.stringify({
      android_channel_permissions: channelPermissions.map((a) => {
        return {
          id: a.id,
          is_notification_on: a.isNotificationOn,
        };
      }),
    }),
  });
  return success;
};

export {
  sendNotificationReadReceipt,
  sendChannelPermissionStatus,
  createChannelGroups,
  fetchIosChannelGroups,
};
