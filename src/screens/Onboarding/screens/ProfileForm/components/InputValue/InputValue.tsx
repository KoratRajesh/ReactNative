import { Pressable } from 'react-native';

import { Stack, StyledText } from '@components';

import { Props } from './types';

const InputValue = ({ value = '', onPress }: Props) => {
  return (
    <Pressable onPress={onPress}>
      <Stack>
        <StyledText variant="h3">{value}</StyledText>
        {/* TODO: Add pencil icon (Edit icon) */}
      </Stack>
    </Pressable>
  );
};

export { InputValue };
