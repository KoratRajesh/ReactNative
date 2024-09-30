import Tile from './Tile';

import FastImage from 'react-native-fast-image';
import styles from './styles';
import { useCallback, useRef } from 'react';
import { BottomSheet, BottomSheetRef } from '@components';
import CommunityNotificationSheet from '../../ChatMessages/screens/CommunityChat/components/CommunityNotificationSheet';
import { useUserDetailsQuery } from '@hooks';

const CommunityNotificationTile = () => {
  const bottomSheetRef = useRef<BottomSheetRef>(null);

  const { data } = useUserDetailsQuery({
    select: (data) => ({
      userLoginMethod: data.userLoginMethod,
      emailNotificationMeta: data.emailNotificationMeta,
    }),
  });

  const changeNotificationPreference = useCallback(
    async (isEnabled: boolean) => {
      console.log('isEnabled', isEnabled);
      bottomSheetRef.current?.present();
    },
    []
  );

  return (
    <>
      <Tile
        description="So you know when your message gets a reaction/reply"
        isEnabled={data?.emailNotificationMeta.isNotificationOn ?? false}
        title="Community Notifications"
        icon={
          <FastImage
            source={require('@images/chat-screen/chat-icon-blue.webp')}
            style={styles.mail}
          />
        }
        onChange={changeNotificationPreference}
      />
      <BottomSheet ref={bottomSheetRef}>
        <CommunityNotificationSheet showHeader />
      </BottomSheet>
    </>
  );
};

export default CommunityNotificationTile;
