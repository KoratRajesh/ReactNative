import { View } from 'react-native';
import { BackWithShaftIcon, OutlinedText, TopNavIconButton } from '@components';
import styles from './styles';
import { dimensions } from '@foundation';
import { Props } from './types';

const Header = ({ onBack }: Props) => {
  return (
    <View style={styles.headerWrapper}>
      <View style={styles.titleWrapper}>
        <TopNavIconButton
          icon={<BackWithShaftIcon size={dimensions[5]} />}
          onPress={onBack}
        />
        <OutlinedText variant="h2-pro">Schmooze support</OutlinedText>
      </View>
    </View>
  );
};

export default Header;
