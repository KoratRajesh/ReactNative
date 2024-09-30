import { View } from 'react-native';
import { useMemo } from 'react';

import { Divider, Show } from '@components';
import { colors } from '@foundation';
import { useUserDetailsQuery } from '@hooks';

import ContactsTile from '../ContactsTile';
import NotificationsTile from '../NotificationsTile';
import MediaStorageTile from '../MediaTile';
import CommunityNotificationTile from '../CommunityNotificationTile';
import styles from './styles';
import EmailNotificationTile from '../EmailNotificationTile';

const PermissionsCard = () => {
  const { data } = useUserDetailsQuery({
    select: (data) => ({
      userLoginMethod: data.userLoginMethod,
      emailNotificationMeta: data.emailNotificationMeta,
    }),
  });
  const showEmailTile = useMemo(() => {
    if (!data) return false;
    return (
      data.userLoginMethod.includes('@') ||
      !!data.emailNotificationMeta.altEmail
    );
  }, [data]);
  const showCommuntiyTile = true;
  return (
    <View style={styles.wrapper}>
      <NotificationsTile />
      <Divider color={colors.divider.dividerWhiteDiv} />
      <Show when={showEmailTile}>
        <>
          <EmailNotificationTile />
          <Divider color={colors.divider.dividerWhiteDiv} />
        </>
      </Show>
      <Show when={showCommuntiyTile}>
        <>
          <CommunityNotificationTile />
          <Divider color={colors.divider.dividerWhiteDiv} />
        </>
      </Show>
      <ContactsTile />
      <Divider color={colors.divider.dividerWhiteDiv} />
      <MediaStorageTile />
    </View>
  );
};

export default PermissionsCard;
