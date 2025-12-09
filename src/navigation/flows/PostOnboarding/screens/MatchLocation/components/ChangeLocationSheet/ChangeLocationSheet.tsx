import { Keyboard, Pressable } from 'react-native';

import { StyledText } from '@components';

import type { Props } from './types';
import styles from './styles';
import ChangeLocationModal from '../ChangeLocationModal';

const ChangeLocationSheet = ({ onPress }: Props) => {
  const dismissKeyboard = () => Keyboard.dismiss();
  return (
    <Pressable style={styles.wrapper} onPress={dismissKeyboard}>
      <StyledText style={{ textAlign: 'center' }} variant="h3">
        Change your match location
      </StyledText>
      <ChangeLocationModal onClose={() => onPress('')} />
    </Pressable>
  );
};

export default ChangeLocationSheet;
