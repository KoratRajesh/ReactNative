import { ColorValue, ViewStyle } from 'react-native';
import { StyledTextProps } from '../StyledText';

export type Props = StyledTextProps & {
  outlineColor?: ColorValue;
  outlineThickness?: number;
  wrapperStyle?: ViewStyle;
};
