import { View } from 'react-native';

import { BackWithShaftIcon, IconButton, OutlinedText } from '@components';

import styles from './styles';
import { dimensions } from '@foundation';

import type { Props } from './types';

const Header = ({ onBackPress }: Props) => {
  return (
    <View style={styles.wrapper}>
      <IconButton
        icon={<BackWithShaftIcon size={dimensions[5]} />}
        onPress={onBackPress}
      />

      <OutlinedText shadowVariant="lg" variant="h2-pro">
        Edit Profile
      </OutlinedText>

      <View style={styles.rightPlaceholder} />
    </View>
  );
};

export default Header;
