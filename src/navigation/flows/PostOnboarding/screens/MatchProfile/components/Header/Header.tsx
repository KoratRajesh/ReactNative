import { View } from 'react-native';

import { TopNavIconButton, StyledText, BackWithShaftIcon } from '@components';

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
      <StyledText variant="h2">Profile</StyledText>
    </View>
  );
};

export default Header;
