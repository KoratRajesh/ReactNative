import { ReactNode } from 'react';
import { View } from 'react-native';

import { StyledText } from '@components/StyledText';

import styles from './styles';
import { colors, stroke } from '@foundation';

import { Props } from './types';

const TOTAL_OUTLINE_DIRECTIONS = 12;

const OutlinedText = ({
  children,
  style,
  wrapperStyle,
  outlineThickness = stroke.lg,
  outlineColor = colors.black,
  variant = 'h2-pro',
  ...props
}: Props) => {
  const outlines: ReactNode[] = [];
  for (let i = 0; i < TOTAL_OUTLINE_DIRECTIONS; i++) {
    const xOffset =
      outlineThickness * Math.sin((i * 2 * Math.PI) / TOTAL_OUTLINE_DIRECTIONS);
    const yOffset =
      outlineThickness * Math.cos((i * 2 * Math.PI) / TOTAL_OUTLINE_DIRECTIONS);

    const outlineStyle = {
      ...style,
      ...styles.content,
      ...styles.outline,
      color: outlineColor,
      transform: [{ translateX: xOffset }, { translateY: yOffset }],
    };

    outlines.push(
      <StyledText
        key={i}
        selectable={false}
        style={outlineStyle}
        variant={variant}
        {...props}
      >
        {children}
      </StyledText>
    );
  }

  const textStyle = {
    ...styles.contentColorStyles,
    ...style,
    ...styles.content,
  };

  return (
    <View style={[styles.wrapper, wrapperStyle]}>
      <StyledText style={textStyle} variant={variant} {...props}>
        {children}
      </StyledText>
      {outlines}
    </View>
  );
};

export { OutlinedText };
