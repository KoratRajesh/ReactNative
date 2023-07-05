import { View } from 'react-native';

import { CrossIcon, TopNavIconButton, OutlinedText } from '@components';

import styles from './styles';
import { dimensions } from '@foundation';

import type { Props } from './types';

const Header = ({ onBackPress }: Props) => {
  return (
    <View style={styles.wrapper}>
      <TopNavIconButton
        icon={<CrossIcon size={dimensions[4]} />}
        size="md"
        onPress={onBackPress}
      />
      <OutlinedText shadowVariant="sm" variant="h2-pro">
        Profile
      </OutlinedText>
    </View>
  );
};

export default Header;
