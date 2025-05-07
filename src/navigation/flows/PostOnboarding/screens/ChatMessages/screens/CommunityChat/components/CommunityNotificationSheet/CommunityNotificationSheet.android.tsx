import { useState, useEffect, useCallback } from 'react';
// import notifee from '@notifee/react-native';

import { useNotificationChannelQuery } from '@hooks';
import CommunityNotificationSheetUI from './CommunityNotificationSheetUI';
import { CommonProps } from './types';
import { openNotificationSettings } from '@utils';
import { AppState } from 'react-native';

const CommunityNotifSheetIOS = ({ header }: CommonProps) => {
  const { data: androidChannels } = useNotificationChannelQuery();
  const [communityChannels, setCommunityChannels] = useState<
    { id: string; name: string; isNotificationOn: boolean }[]
  >([]);
  const fetchChannels = useCallback(async () => {
    if (!androidChannels || !androidChannels.channelGroups) return;
    const group = androidChannels.channelGroups.find(
      (item) => item.id === 'CG_SCHMOOZE__COMMUNITY_NOTIFS'
    );
    if (!group) return;
    //TODO fix notifee then uncomment this
    /*const notifeeChannels = await notifee.getChannels();
    const channels = group.channels.map((channel) => ({
      id: channel.id,
      name: channel.name,
      isNotificationOn: notifeeChannels.some(
        (option) => option.id === channel.id && !option.blocked
      ),
    }));
    console.log('channels', channels);

    setCommunityChannels(channels);*/
  }, [androidChannels]);

  useEffect(() => {
    fetchChannels();
    const appStateSubscription = AppState.addEventListener(
      'change',
      (state) => {
        if (state === 'active') {
          fetchChannels();
        }
      }
    );
    return () => appStateSubscription.remove();
  }, [fetchChannels]);

  const onChange = () => {
    openNotificationSettings();
  };

  return (
    <CommunityNotificationSheetUI
      channels={communityChannels}
      header={header}
      onChange={onChange}
    />
  );
};

export default CommunityNotifSheetIOS;
