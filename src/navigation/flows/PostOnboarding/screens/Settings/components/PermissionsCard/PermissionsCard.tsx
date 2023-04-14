import { View } from 'react-native';

import { Divider } from '@components';
import ContactsTile from '../ContactsTile';
import LocationTile from '../LocationTile';
import NotificationsTile from '../NotificationsTile';

import styles from './styles';

const PermissionsCard = () => {
  return (
    <View style={styles.wrapper}>
      <NotificationsTile />
      <Divider />
      <LocationTile />
      <Divider />
      <ContactsTile />
    </View>
  );
};

export default PermissionsCard;
