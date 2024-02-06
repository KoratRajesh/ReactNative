import { View } from 'react-native';

import { CrossIcon, OutlinedText, TopNavIconButton } from '@components';
import { colors, dimensions } from '@foundation';
import styles from './styles';
import { Props } from './types';

const Header = ({ navigateToPrevScreen }: Props) => {
  return (
    <View style={styles.header}>
      <TopNavIconButton
        icon={<CrossIcon color={colors.steelBlue} size={dimensions[5]} />}
        onPress={navigateToPrevScreen}
      />
      <OutlinedText>Invite your crush</OutlinedText>
    </View>
  );
};

export default Header;
