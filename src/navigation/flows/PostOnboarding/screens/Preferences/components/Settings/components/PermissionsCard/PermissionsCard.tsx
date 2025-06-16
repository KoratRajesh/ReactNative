import { Divider, Show } from '@components';
import { useJoinedCommunitiesQuery, useUserDetailsQuery } from '@hooks';

import CommunityNotificationTile from '../CommunityNotificationTile';
import ContactsTile from '../ContactsTile';
import EmailNotificationTile from '../EmailNotificationTile';
import MediaStorageTile from '../MediaTile';
import NotificationsTile from '../NotificationsTile';
import { View } from 'react-native';
import { colors } from '@foundation';
import styles from './styles';
import { useMemo } from 'react';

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
  const { data: joinedCommunities } = useJoinedCommunitiesQuery();
  const showCommuntiyTile = Object.keys(joinedCommunities ?? {}).length > 0;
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
