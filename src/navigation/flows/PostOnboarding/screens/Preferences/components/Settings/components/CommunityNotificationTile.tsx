import { BottomSheet, BottomSheetRef } from '@components';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  useAuth,
  useIosNotificationChannelQuery,
  useNotificationChannelQuery,
} from '@hooks';
// /Users/amareshwaran/app/src/navigation/flows/PostOnboarding/screens/ChatMessages/screens/CommunityChat/components/CommunityNotificationSheet/index.ts
import { CommunityNotificationSheet } from '../../../../../screens/ChatMessages/screens/CommunityChat/components/CommunityNotificationSheet';
// import { CommunityNotificationSheet } from '../../ChatMessages/screens/CommunityChat/components/CommunityNotificationSheet';
import FastImage from 'react-native-fast-image';
import { Platform } from 'react-native';
import Tile from './Tile';
import notifee from '@notifee/react-native';
import styles from './styles';
import { NotificationManager } from '@managers';

const CommunityNotificationTile = () => {
  const bottomSheetRef = useRef<BottomSheetRef>(null);
  const authToken = useAuth((state) => state.token);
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

  const fetchChannels = useCallback(async () => {
    if (Platform.OS === 'ios' || !androidChannels?.channelGroups) return;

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
  }, [androidChannels]);

  useEffect(() => {
    fetchChannels();
  }, [fetchChannels]);

  const onDismissNotifSheet = useCallback(async () => {
    if (!authToken) return;

    const status = await NotificationManager.getPermissionStatus();
    const isPermissionGranted = status === 'GRANTED';

    const preferencesPayload = {
      isNotificationEnabled: isPermissionGranted,
      authToken: authToken,
    };

    if (Platform.OS === 'android') {
      await NotificationManager.updatePreferencesOnServer(preferencesPayload);
      fetchChannels();
    } else {
      const allChannels =
        iosChannels?.channelGroups.flatMap((group) => group.channels) ?? [];
      const preferences = allChannels.map((channel) => ({
        id: channel.id,
        is_notification_on: channel.isNotificationOn,
      }));
      await NotificationManager.updatePreferencesOnServer({
        ...preferencesPayload,
        iosPreferences: preferences,
      });
    }
  }, [authToken, iosChannels?.channelGroups, fetchChannels]);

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
      <BottomSheet ref={bottomSheetRef} onDismiss={onDismissNotifSheet}>
        <CommunityNotificationSheet header="Manage community notifications" />
      </BottomSheet>
    </>
  );
};

export default CommunityNotificationTile;
