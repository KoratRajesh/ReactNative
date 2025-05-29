import Tile from './Tile';

import FastImage from '@d11/react-native-fast-image';
import styles from './styles';
import { useToggleEmailNotification, useUserDetailsQuery } from '@hooks';
import { useQueryClient } from '@providers';
import { QueryKeyGenerator } from '@utils';
import { UserProfile } from '@types';
import { useCallback } from 'react';

const EmailNotificationTile = () => {
  const queryClient = useQueryClient();

  const { mutateAsync } = useToggleEmailNotification({});

  const { data } = useUserDetailsQuery({
    select: (data) => ({
      userLoginMethod: data.userLoginMethod,
      emailNotificationMeta: data.emailNotificationMeta,
    }),
  });

  const changeNotificationPreference = useCallback(
    async (isEnabled: boolean) => {
      const hasLoggedInViaEmail = data?.userLoginMethod.includes('@');
      const payload = {
        is_notification_on: isEnabled,
      };

      if (!hasLoggedInViaEmail) {
        payload['alt_email'] = data?.emailNotificationMeta?.altEmail;
      }

      await mutateAsync({ payload });
      queryClient.setQueryData(
        QueryKeyGenerator.SelfUser(),
        (oldData: UserProfile) => {
          if (!oldData) return oldData;
          return {
            ...oldData,
            emailNotificationMeta: {
              ...oldData.emailNotificationMeta,
              isNotificationOn: isEnabled,
            },
          };
        }
      );
    },
    [
      data?.emailNotificationMeta?.altEmail,
      data?.userLoginMethod,
      mutateAsync,
      queryClient,
    ]
  );

  return (
    <Tile
      description="So you know when you get a new match or chat"
      isEnabled={data?.emailNotificationMeta.isNotificationOn ?? false}
      title="Email Notifications"
      icon={
        <FastImage
          source={require('@images/common/mail.webp')}
          style={styles.mail}
        />
      }
      onChange={changeNotificationPreference}
    />
  );
};

export default EmailNotificationTile;
