import { ViewProps, ViewStyle } from 'react-native';

type Style = Omit<ViewStyle, 'flexDirection'>;

export interface Props extends ViewProps {
  direction?: 'row' | 'column' | 'row-reverse' | 'column-reverse';
  gap?: number;
  style?: Style;
}
