import { ReactNode } from 'react';
import { ColorValue, ViewStyle } from 'react-native';

type StyleProps = Omit<ViewStyle, 'backgroundColor' | 'width'>;

export interface Props {
  backgroundColor?: ColorValue;
  children?: ReactNode;
  style?: StyleProps;
  width?: string | number;
}
