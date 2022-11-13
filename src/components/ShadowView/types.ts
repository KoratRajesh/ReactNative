import { ViewProps, ViewStyle } from 'react-native';

export interface Props extends ViewProps {
  shadowOffset?: number;
  style?: ViewStyle;
}
