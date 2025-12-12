import { Keyboard, Pressable } from 'react-native';

import { StyledText } from '@components';

import ChangeLocationModal from '../ChangeLocationModal';
import styles from './styles';
import type { Props } from './types';

const ChangeLocationSheet = ({ onPress }: Props) => {
  const dismissKeyboard = () => Keyboard.dismiss();
  return (
    <Pressable style={styles.wrapper} onPress={dismissKeyboard}>
      <StyledText style={{ textAlign: 'center' }} variant="h3">
        Change your match location
      </StyledText>
      <ChangeLocationModal onClose={onPress} />
    </Pressable>
  );
};

export default ChangeLocationSheet;
