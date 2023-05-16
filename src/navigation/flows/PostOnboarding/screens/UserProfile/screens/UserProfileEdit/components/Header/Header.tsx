import { View } from 'react-native';

import { BackWithShaftIcon, IconButton, OutlinedText } from '@components';

import styles from './styles';
import { dimensions } from '@foundation';

import type { Props } from './types';
import AccountActionButtons from '../AccountActionButtons/AccountActionButtons';

const Header = ({ onBackPress }: Props) => {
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
      <AccountActionButtons />
    </View>
  );
};

export default Header;
