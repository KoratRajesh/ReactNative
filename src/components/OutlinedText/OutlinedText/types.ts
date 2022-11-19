import { ColorValue, ViewStyle } from 'react-native';
import { StyledTextProps } from '@components/StyledText';

export type Props = StyledTextProps & {
  outlineColor?: ColorValue;
  outlineThickness?: number;
  wrapperStyle?: ViewStyle;
};
