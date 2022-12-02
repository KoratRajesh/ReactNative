import { Pressable } from 'react-native';

import { Stack } from '@components/Stack';
import { StyledText } from '@components/StyledText';

import { styles } from './styles';
import { colorSchemes } from './colorSchemes';

import { Props } from './types';

const InteractiveTag = ({
  colorScheme,
  variant,
  label,
  onPress,
  ...props
}: Props) => {
  const currentVariant = variant ?? 'default';
  const currentColorScheme = colorScheme ?? 'purple';

  const { backgroundColor, contentColor } = colorSchemes[currentColorScheme];
  const containerStyle = { backgroundColor };
  const textStyle = { color: contentColor };

  const renderedLabel =
    currentVariant === 'add' ? null : (
      <StyledText style={textStyle} variant="b2-m">
        {label}
      </StyledText>
    );

  return (
    <Pressable
      style={[styles.wrapper, containerStyle]}
      onPress={onPress}
      {...props}
    >
      <Stack>
        {renderedLabel}
        {/* TODO: Add icon support */}
      </Stack>
    </Pressable>
  );
};

export { InteractiveTag };
