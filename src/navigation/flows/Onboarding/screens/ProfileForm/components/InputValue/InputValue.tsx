import { Pressable } from 'react-native';

import { EditIcon, Stack, StyledText } from '@components';

import { styles } from './styles';
import { colors, dimensions } from '@foundation';

import { Props } from './types';

const InputValue = ({ value = '', onPress }: Props) => {
  return (
    <Pressable onPress={onPress}>
      <Stack direction="row" gap={dimensions[1.5]} style={styles.wrapper}>
        <StyledText variant="h3">{value}</StyledText>
        <EditIcon color={colors.black} size={dimensions[3]} />
      </Stack>
    </Pressable>
  );
};

export { InputValue };
