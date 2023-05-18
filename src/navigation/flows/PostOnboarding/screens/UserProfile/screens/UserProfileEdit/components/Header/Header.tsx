import { View } from 'react-native';

import {
  BackWithShaftIcon,
  IconButton,
  OutlinedText,
  PreferenceIcon,
} from '@components';

import styles from './styles';
import { dimensions } from '@foundation';

import type { Props } from './types';

const Header = ({ goToSettingsScreen, onBackPress }: Props) => {
  return (
    <View style={styles.wrapper}>
      <IconButton
        icon={<BackWithShaftIcon size={dimensions[4]} />}
        size="md"
        onPress={onBackPress}
      />
      <OutlinedText shadowVariant="sm" variant="h2-pro">
        Edit Profile
      </OutlinedText>

      <IconButton
        icon={<PreferenceIcon size={dimensions[3.5]} />}
        size="md"
        onPress={goToSettingsScreen}
      />
    </View>
  );
};

export default Header;
