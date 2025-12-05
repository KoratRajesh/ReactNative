import { Keyboard, Pressable } from 'react-native';

import { StyledText } from '@components';

import type { Props } from './types';
import styles from './styles';
import ChangeLocationModal from '../ChangeLocationModal';

const ChangeLocationSheet = ({ onPress, hometown, title }: Props) => {
  const dismissKeyboard = () => Keyboard.dismiss();

  return (
    <Pressable style={styles.wrapper} onPress={dismissKeyboard}>
      <StyledText style={{ textAlign: 'center' }} variant="h3">
        {title
          ? title
          : `${
              hometown && hometown.length > 0
                ? 'Update hometown'
                : 'Add hometown'
            }`}
      </StyledText>
      <ChangeLocationModal onClose={onPress} />
    </Pressable>
  );
};

export default ChangeLocationSheet;
