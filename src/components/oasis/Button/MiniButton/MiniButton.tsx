import { Pressable } from 'react-native';

import StyledText from '../../StyledText';

import styles from './styles';

import type { Props } from './types';

const MiniButton = ({ label, onPress, ...props }: Props) => {
  return (
    <Pressable style={styles.wrapper} onPress={onPress} {...props}>
      <StyledText style={styles.text} variant="c1-m">
        {label}
      </StyledText>
    </Pressable>
  );
};

export default MiniButton;
