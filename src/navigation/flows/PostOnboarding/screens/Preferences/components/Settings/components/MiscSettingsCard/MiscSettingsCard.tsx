import { colors } from '@foundation';
import { View } from 'react-native';

import { PauseAccountTile, ReadReceiptsTile } from './components';
import { Divider } from '@components';
import styles from './styles';

const MiscSettingsCard = () => {
  return (
    <View style={styles.wrapper}>
      <ReadReceiptsTile />
      <Divider color={colors.divider.dividerWhiteDiv} />
      <PauseAccountTile />
    </View>
  );
};

export default MiscSettingsCard;
