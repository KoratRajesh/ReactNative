import { View } from 'react-native';
import { HeaderProfileButton } from '../../../../components';
import { OutlinedText } from '@components';
import MemeVibeSheetButton from '../MemeVibeSheetButton/MemeVibeSheetButton';
import { styles } from './styles';
import type { Props } from './types';

const Header = ({ goToProfileScreen }: Props) => {
  return (
    <View style={styles.header}>
      <HeaderProfileButton onPress={goToProfileScreen} />
      <View style={styles.headingWrapper}>
        <OutlinedText shadowVariant="sm" variant="h2-pro">
          Schmooze
        </OutlinedText>
      </View>
      <MemeVibeSheetButton />
    </View>
  );
};

export default Header;
