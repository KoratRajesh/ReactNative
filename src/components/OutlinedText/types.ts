import { ColorValue, ViewStyle } from 'react-native';

import { StyledTextProps } from '@components/StyledText';
import { typographyShadows } from '@foundation';

export interface Props extends StyledTextProps {
  outlineColor?: ColorValue;
  outlineThickness?: number;
  shadowVariant?: keyof typeof typographyShadows;
  wrapperStyle?: ViewStyle;
}
