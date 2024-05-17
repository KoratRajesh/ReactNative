import { View } from 'react-native';

import { Divider } from '@components';

import ContactsTile from '../ContactsTile';
import NotificationsTile from '../NotificationsTile';
import MediaStorageTile from '../MediaTile';
import styles from './styles';
import { colors } from '@foundation';

const PermissionsCard = () => {
  return (
    <View style={styles.wrapper}>
      <NotificationsTile />
      <Divider color={colors._newColors.divider.dividerWhiteDiv} />
      <ContactsTile />
      <Divider color={colors._newColors.divider.dividerWhiteDiv} />
      <MediaStorageTile />
    </View>
  );
};

export default PermissionsCard;
