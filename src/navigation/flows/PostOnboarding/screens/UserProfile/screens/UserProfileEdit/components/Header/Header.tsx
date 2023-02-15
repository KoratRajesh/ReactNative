import { View } from 'react-native';
import {
  BackWithShaftIcon,
  IconButton,
  OutlinedText,
} from '@schmoozedating/oasis';
import { dimensions } from '@schmoozedating/oasis/foundation';

import styles from './styles';

import { Props } from './types';

const Header = ({ onBackPress }: Props) => {
  return (
    <View style={styles.wrapper}>
      <IconButton
        icon={<BackWithShaftIcon size={dimensions[5]} />}
        onPress={onBackPress}
      />

      <OutlinedText shadowVariant="lg" variant="h2-pro">
        Edit Profile
      </OutlinedText>

      <View style={styles.rightPlaceholder} />
    </View>
  );
};

export default Header;
