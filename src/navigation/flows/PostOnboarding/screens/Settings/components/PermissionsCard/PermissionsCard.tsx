import { View } from 'react-native';

import { Divider } from '@components';

import ContactsTile from '../ContactsTile';
import NotificationsTile from '../NotificationsTile';
import MediaStorageTile from '../MediaTile';
import styles from './styles';

const PermissionsCard = () => {
  return (
    <View style={styles.wrapper}>
      <NotificationsTile />
      <Divider />
      <ContactsTile />
      <Divider />
      <MediaStorageTile />
    </View>
  );
};

export default PermissionsCard;
