import { Pressable } from 'react-native';
import { EditIcon, StyledText } from '@schmoozedating/oasis';
import { colors, dimensions } from '@schmoozedating/oasis/foundation';

import styles from './styles';

import { Props } from './types';

const InputValue = ({ value = '', onPress }: Props) => {
  return (
    <Pressable style={styles.wrapper} onPress={onPress}>
      <StyledText variant="h3">{value}</StyledText>
      <EditIcon color={colors.black} size={dimensions[3]} />
    </Pressable>
  );
};

export default InputValue;
