import { View } from 'react-native';

import { TopNavIconButton, OutlinedText, BackWithShaftIcon } from '@components';

import styles from './styles';
import { dimensions } from '@foundation';

import type { Props } from './types';

const Header = ({ onBackPress }: Props) => {
  return (
    <View style={styles.wrapper}>
      <TopNavIconButton
        icon={<BackWithShaftIcon size={dimensions[5]} />}
        size="md"
        onPress={onBackPress}
      />
      <OutlinedText variant="h2">Profile</OutlinedText>
    </View>
  );
};

export default Header;
