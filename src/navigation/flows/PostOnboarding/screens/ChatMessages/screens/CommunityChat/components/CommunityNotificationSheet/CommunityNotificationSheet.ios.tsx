import {
  IOSNotificationChannelQueryData,
  useIosNotificationChannelQuery,
} from '@hooks';

import CommunityNotificationSheetUI from './CommunityNotificationSheetUI';
import { CommonProps } from './types';
import { useMemo } from 'react';
import { useQueryClient } from '@providers';
import { QueryKeyGenerator } from '@utils';

const CommunityNotifSheetIOS = ({ showHeader }: CommonProps) => {
  const { data: iosChannels } = useIosNotificationChannelQuery({});
  const client = useQueryClient();
  const communityChannels = useMemo(() => {
    if (!iosChannels || !iosChannels.channelGroups) return [];
    const group = iosChannels.channelGroups.find(
      (item) => item.id === 'CG_SCHMOOZE__COMMUNITY_NOTIFS'
    );
    if (!group) return [];
    return group.channels.map((channel) => ({
      id: channel.id,
      name: channel.name,
      isNotificationOn: channel.isNotificationOn,
    }));
  }, [iosChannels]);

  const updateQueryData = (id: string) => {
    client.setQueryData<IOSNotificationChannelQueryData>(
      QueryKeyGenerator.IOSNotificationChannels(),
      (prev: IOSNotificationChannelQueryData) => {
        if (!prev) return prev;
        return {
          ...prev,
          channelGroups: prev.channelGroups.map((group) => {
            if (group.id !== 'CG_SCHMOOZE__COMMUNITY_NOTIFS') return group;
            return {
              ...group,
              channels: group.channels.map((channel) => {
                if (channel.id !== id) return channel;
                return {
                  ...channel,
                  isNotificationOn: !channel.isNotificationOn,
                };
              }),
            };
          }),
        };
      }
    );
  };
  const onChange = (_, id: string) => {
    updateQueryData(id);
  };
  return (
    <CommunityNotificationSheetUI
      channels={communityChannels}
      showHeader={showHeader}
      onChange={onChange}
    />
  );
};

export default CommunityNotifSheetIOS;
