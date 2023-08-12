import { View } from 'react-native';
import { CrossIcon, OutlinedText, TopNavIconButton } from '@components';
import { colors, dimensions } from '@foundation';
import styles from './styles';
import type { Props } from './types';

const Header = ({ title, navigateToPrevScreen }: Props) => {
  return (
    <View style={styles.titleView}>
      <TopNavIconButton
        icon={<CrossIcon color={colors.steelBlue} size={dimensions[4]} />}
        onPress={navigateToPrevScreen}
      />
      <OutlinedText shadowVariant="sm" variant="h2-pro">
        {title}
      </OutlinedText>
    </View>
  );
};

export default Header;
