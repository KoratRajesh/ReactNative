import { View } from 'react-native';
import { CrossIcon, OutlinedText, TopNavIconButton } from '@components';
import { colors, dimensions } from '@foundation';
import styles from './styles';
import type { Props } from './types';

const Header = ({ title, navigateToPrevScreen }: Props) => {
  return (
    <View style={styles.titleView}>
      <TopNavIconButton
        icon={
          <CrossIcon color={colors.primary.yaleBlue} size={dimensions[6]} />
        }
        onPress={navigateToPrevScreen}
      />
      <OutlinedText shadowVariant="sm" variant="h2-pro">
        {title}
      </OutlinedText>
      <View style={{ height: 36, aspectRatio: 1 }} />
    </View>
  );
};

export default Header;
