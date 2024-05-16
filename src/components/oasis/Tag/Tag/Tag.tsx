import { View } from 'react-native';

import StyledText from '../../StyledText';

import styles from './styles';
import colorSchemes from './colorSchemes';
import { borderRadii, borderWidths, colors, dimensions } from '@foundation';

import type { Props } from './types';

const Tag = ({
  colorScheme = 'white',
  size = 'lg',
  label,
  fontVariant,
}: Props) => {
  const { backgroundColor, textColor } = colorSchemes[colorScheme];
  const textStyle = { color: textColor };
  const textVariant = fontVariant
    ? fontVariant
    : size === 'sm'
    ? 'c1-m'
    : 'b2-m';

  let borderRadius: number = borderRadii.lg;
  let borderWidth: number = borderWidths.zero;
  let height = dimensions[6];
  let paddingHorizontal = dimensions[3];
  switch (size) {
    case 'md':
      height = dimensions[5];
      paddingHorizontal = dimensions[2];
      break;
    case 'sm':
      borderRadius = borderRadii.sm;
      borderWidth = borderWidths.thicker;

      // Adding border width to account for the border in 'sm' size tag.
      height = dimensions[4] + 2 * borderWidth;
      paddingHorizontal = dimensions[1];
      break;
  }

  const containerStyle = {
    backgroundColor,
    borderRadius,
    borderWidth,
    height,
    paddingHorizontal,
    borderColor: colors._newColors.common.white,
  };

  return (
    <View style={[styles.wrapper, containerStyle]}>
      <StyledText style={textStyle} variant={textVariant}>
        {label}
      </StyledText>
    </View>
  );
};

export default Tag;
