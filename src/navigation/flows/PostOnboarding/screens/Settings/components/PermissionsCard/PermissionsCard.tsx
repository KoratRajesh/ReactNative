import { View } from 'react-native';

import { Divider, Show } from '@components';

import ContactsTile from '../ContactsTile';
import NotificationsTile from '../NotificationsTile';
import MediaStorageTile from '../MediaTile';
import styles from './styles';
import { colors } from '@foundation';
import EmailNotificationTile from '../EmailNotificationTile';
import { useUserDetailsQuery } from '@hooks';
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
      <ContactsTile />
      <Divider color={colors.divider.dividerWhiteDiv} />
      <MediaStorageTile />
    </View>
  );
};

export default PermissionsCard;
