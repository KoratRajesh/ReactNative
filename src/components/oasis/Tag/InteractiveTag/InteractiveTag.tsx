import type { ReactNode } from 'react';
import { Pressable } from 'react-native';

import { CrossIcon, PlusIcon } from '../../Icon';
import StyledText from '../../StyledText';

import styles from './styles';
import colorSchemes from './colorSchemes';
import { colors, dimensions } from '@foundation';

import type { Props } from './types';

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
  if (variant === 'edit') {
    renderedIcon = <CrossIcon color={colors.onyx} size={dimensions[3]} />;
  }
  if (variant === 'add') {
    renderedIcon = <PlusIcon color={colors.black} size={dimensions[3]} />;
  }

  return (
    <Pressable
      testID={testID}
      style={[
        styles.wrapper,
        variant === 'add' ? styles.addRow : null,
        containerStyle,
      ]}
      onPress={onPress}
      {...props}
    >
      {renderedLabel}
      {renderedIcon}
    </Pressable>
  );
};

export default InteractiveTag;
