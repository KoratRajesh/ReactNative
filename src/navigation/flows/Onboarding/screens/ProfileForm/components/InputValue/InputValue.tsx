import { Pressable } from 'react-native';

import { EditIcon, StyledText } from '@components';

import styles from './styles';
import { colors, dimensions } from '@foundation';

import type { Props } from './types';

const InputValue = ({ value = '', onPress }: Props) => {
  return (
    <Pressable style={styles.wrapper} onPress={onPress}>
      <StyledText variant="h3">{value}</StyledText>
      <EditIcon color={colors.black} size={dimensions[3]} />
    </Pressable>
  );
};

export default InputValue;
