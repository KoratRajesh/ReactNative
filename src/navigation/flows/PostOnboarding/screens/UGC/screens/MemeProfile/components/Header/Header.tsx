import { View } from 'react-native';
import {
  CrossIcon,
  MenuHorizontalIcon,
  OutlinedText,
  TopNavIconButton,
} from '@components';
import { colors, dimensions } from '@foundation';

import styles from './styles';
import type { Props } from './types';

const Header = ({ navigateToPrevScreen, onPressMenu }: Props) => {
  return (
    <View style={styles.wrapper}>
      <View style={styles.titleWrapper}>
        <TopNavIconButton
          icon={<CrossIcon color={colors.steelBlue} size={dimensions[5]} />}
          onPress={navigateToPrevScreen}
        />
        <OutlinedText variant="h2-pro">Your Memes</OutlinedText>
      </View>
      <TopNavIconButton
        icon={
          <MenuHorizontalIcon color={colors.steelBlue} size={dimensions[5]} />
        }
        onPress={onPressMenu}
      />
    </View>
  );
};

export default Header;
