import type { StyleProp, ViewProps, ViewStyle } from 'react-native';

export interface Props extends ViewProps {
  shadowOffset?: {
    x: number;
    y: number;
  };
  style?: StyleProp<ViewStyle>;
}
