import { View } from 'react-native';
import { TopNavIconButton, CrossIcon, OutlinedText } from '@components';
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
      <View style={styles.header}>
        <OutlinedText style={styles.titleText} variant="h2-pro">
          Give feedback
        </OutlinedText>
      </View>
    </View>
  );
};

export default Header;
