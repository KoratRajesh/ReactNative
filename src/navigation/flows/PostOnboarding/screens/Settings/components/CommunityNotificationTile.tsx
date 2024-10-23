import { BottomSheet, BottomSheetRef } from '@components';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  useIosNotificationChannelQuery,
  useNotificationChannelQuery,
} from '@hooks';

import { CommunityNotificationSheet } from '../../ChatMessages/screens/CommunityChat/components/CommunityNotificationSheet';
import FastImage from 'react-native-fast-image';
import { Platform } from 'react-native';
import Tile from './Tile';
import notifee from '@notifee/react-native';
import styles from './styles';

const CommunityNotificationTile = () => {
  const bottomSheetRef = useRef<BottomSheetRef>(null);
  const { data: iosChannels } = useIosNotificationChannelQuery({});
  const getIosNotificationStatus = (): boolean => {
    if (!iosChannels || !iosChannels.channelGroups) return false;
    const group = iosChannels.channelGroups.find(
      (item) => item.id === 'CG_SCHMOOZE__COMMUNITY_NOTIFS'
    );
    if (!group) return false;
    return group.channels.some((channel) => channel.isNotificationOn);
  };

  const changeNotificationPreference = useCallback(async () => {
    bottomSheetRef.current?.present();
  }, []);
  const { data: androidChannels } = useNotificationChannelQuery();
  const [androidChannelEnabled, setAndroidChannelEnabled] = useState(false);

  useEffect(() => {
    if (Platform.OS === 'ios' || !androidChannels?.channelGroups) return;

    const fetchChannels = async () => {
      const group = androidChannels.channelGroups.find(
        (item) => item.id === 'CG_SCHMOOZE__COMMUNITY_NOTIFS'
      );
      if (!group) return;

      const ids = group.channels.map((channel) => channel.id);
      const notifeeChannels = await notifee.getChannels();
      const isEnabled = notifeeChannels.some(
        (item) => ids.includes(item.id) && !item.blocked
      );

      setAndroidChannelEnabled(isEnabled);
    };

    fetchChannels();
  }, [androidChannels]);

  return (
    <>
      <Tile
        description="So you know when your message gets a reaction/reply"
        title="Community Notifications"
        icon={
          <FastImage
            source={require('@images/chat-screen/chat-icon-blue.webp')}
            style={styles.mail}
          />
        }
        isEnabled={Platform.select({
          ios: getIosNotificationStatus(),
          android: androidChannelEnabled,
          default: false,
        })}
        onChange={changeNotificationPreference}
      />
      <BottomSheet ref={bottomSheetRef}>
        <CommunityNotificationSheet header="Manage community notifications" />
      </BottomSheet>
    </>
  );
};

export default CommunityNotificationTile;
