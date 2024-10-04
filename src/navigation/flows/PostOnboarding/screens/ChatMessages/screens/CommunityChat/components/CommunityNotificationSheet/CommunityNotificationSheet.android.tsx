import { useState, useEffect } from 'react';
import notifee from '@notifee/react-native';

import { useNotificationChannelQuery } from '@hooks';
import CommunityNotificationSheetUI from './CommunityNotificationSheetUI';
import { CommonProps } from './types';
import { openNotificationSettings } from '@utils';

const CommunityNotifSheetIOS = ({ showHeader }: CommonProps) => {
  const { data: androidChannels } = useNotificationChannelQuery();
  const [communityChannels, setCommunityChannels] = useState<
    { id: string; name: string; isNotificationOn: boolean }[]
  >([]);

  useEffect(() => {
    const fetchChannels = async () => {
      if (!androidChannels || !androidChannels.channelGroups) return;
      const group = androidChannels.channelGroups.find(
        (item) => item.id === 'CG_SCHMOOZE__COMMUNITY_NOTIFS'
      );
      if (!group) return;

      const notifeeChannels = await notifee.getChannels();
      const channels = group.channels.map((channel) => ({
        id: channel.id,
        name: channel.name,
        isNotificationOn: notifeeChannels.some(
          (option) => option.id === channel.id && !option.blocked
        ),
      }));

      setCommunityChannels(channels);
    };

    fetchChannels();
  }, [androidChannels]);

  const onChange = () => {
    openNotificationSettings();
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
