import { View } from 'react-native';

import { BackWithShaftIcon, IconButton, OutlinedText } from '@components';

import styles from './styles';
import { dimensions } from '@foundation';

const Header = () => {
  return (
    <View style={styles.wrapper}>
      <IconButton icon={<BackWithShaftIcon size={dimensions[5]} />} />

      <OutlinedText shadowVariant="lg" variant="h2">
        EDIT PROFILE
      </OutlinedText>

      <View style={styles.rightPlaceholder} />
    </View>
  );
};

export default Header;
