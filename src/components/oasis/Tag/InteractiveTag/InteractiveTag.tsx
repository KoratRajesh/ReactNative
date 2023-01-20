import { ReactNode } from 'react';
import { Pressable } from 'react-native';

import { CrossIcon, PlusIcon } from '../../Icon';
import { Stack } from '../../Stack';
import { StyledText } from '../../StyledText';

import { styles } from './styles';
import { colorSchemes } from './colorSchemes';
import { colors, dimensions } from '@foundation';

import { Props } from './types';

const InteractiveTag = ({
  colorScheme,
  label,
  variant,
  testID,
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

  let renderedIcon: ReactNode | null = null;
  if (variant === 'edit') {
    renderedIcon = <CrossIcon color={colors.onyx} size={dimensions[3]} />;
  }
  if (variant === 'add') {
    renderedIcon = <PlusIcon color={colors.black} size={dimensions[3]} />;
  }

  return (
    <Pressable
      style={[styles.wrapper, containerStyle]}
      testID={testID}
      onPress={onPress}
      {...props}
    >
      <Stack direction="row" gap={dimensions[1]} style={styles.row}>
        {renderedLabel}
        {renderedIcon}
      </Stack>
    </Pressable>
  );
};

export { InteractiveTag };
