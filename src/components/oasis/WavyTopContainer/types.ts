import type { ReactNode } from 'react';
import type { ColorValue, ViewStyle } from 'react-native';

type StyleProps = Omit<ViewStyle, 'backgroundColor' | 'width'>;

export interface Props {
  backgroundColor?: ColorValue;
  children?: ReactNode;
  style?: StyleProps;
  variant?: 'v1' | 'experimental';
  width?: string | number;
}
