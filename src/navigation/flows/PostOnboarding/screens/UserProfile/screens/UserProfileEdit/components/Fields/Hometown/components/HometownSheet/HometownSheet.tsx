import { Keyboard, Pressable } from 'react-native';

import { StyledText } from '@components';

import type { Props } from './types';
import SearchHometown from '../SearchHometown';
import styles from './styles';

const HomwtownSheet = ({ onPress }: Props) => {
  const dismissKeyboard = () => Keyboard.dismiss();

  return (
    <Pressable style={styles.wrapper} onPress={dismissKeyboard}>
      <StyledText style={{ textAlign: 'center' }} variant="h3">
        Add hometown
      </StyledText>
      <SearchHometown onAdd={onPress} />
    </Pressable>
  );
};

export default HomwtownSheet;
