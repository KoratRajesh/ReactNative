import { colors } from '@foundation';
import { View } from 'react-native';

import { PauseAccountTile, ReadReceiptsTile } from './components';
import { Divider } from '@components';
import styles from './styles';

const MiscSettingsCard = () => {
  return (
    <View style={styles.wrapper}>
      <PauseAccountTile />
      <Divider color={colors.divider.dividerWhiteDiv} />
      <ReadReceiptsTile />
    </View>
  );
};

export default MiscSettingsCard;
