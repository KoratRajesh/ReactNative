import { colors } from '@foundation';
import { Pressable } from 'react-native';

import StyledText from '../../StyledText';

import styles from './styles';

import type { Props } from './types';

const MiniButton = ({ label, onPress, isDisabled, ...props }: Props) => {
  return (
    <Pressable
      style={isDisabled ? styles.disabledWrapper : styles.wrapper}
      onPress={() => {
        if (!isDisabled && onPress) {
          onPress();
        }
      }}
      {...props}
    >
      <StyledText
        variant="c1-m"
        style={
          isDisabled
            ? {
                color: colors.disabledContentColor,
              }
            : styles.text
        }
      >
        {label}
      </StyledText>
    </Pressable>
  );
};

export default MiniButton;
