import { ReactNode } from 'react';
import { Pressable } from 'react-native';

import Stack from '../../Stack';
import { CrossIcon, PlusIcon } from '../../Icon';
import StyledText from '../../StyledText';

import styles from './styles';
import colorSchemes from './colorSchemes';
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
  const currentColorScheme = colorScheme ?? 'purple';

  const { backgroundColor, contentColor } = colorSchemes[currentColorScheme];
  const containerStyle = { backgroundColor };
  const textStyle = { color: contentColor };

  const renderedLabel = label ? (
    <StyledText style={textStyle} variant="b2-m">
      {label}
    </StyledText>
  ) : null;

  let renderedIcon: ReactNode | null = null;
  let labelIconGap = dimensions[1];
  if (variant === 'edit') {
    renderedIcon = <CrossIcon color={colors.onyx} size={dimensions[3]} />;
  }
  if (variant === 'add') {
    labelIconGap = dimensions[2];
    renderedIcon = <PlusIcon color={colors.black} size={dimensions[3]} />;
  }

  return (
    <Pressable
      style={[styles.wrapper, containerStyle]}
      testID={testID}
      onPress={onPress}
      {...props}
    >
      <Stack direction="row" gap={labelIconGap} style={styles.row}>
        {renderedLabel}
        {renderedIcon}
      </Stack>
    </Pressable>
  );
};

export default InteractiveTag;
