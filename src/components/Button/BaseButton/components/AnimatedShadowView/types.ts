import { ReactNode } from 'react';
import { ViewProps, ViewStyle } from 'react-native';
import { SharedValue } from 'react-native-reanimated';

export interface Props extends ViewProps {
  animatedBackgroundStyle?: { backgroundColor: ViewStyle['backgroundColor'] };
  borderRadius: number;
  children?: ReactNode;
  otherAnimatedStyles?: Omit<ViewStyle, 'backgroundColor'>;
  shadowOffset?: SharedValue<{ x: number; y: number }>;
  style?: Omit<ViewStyle, 'backgroundColor' | 'borderRadius'>;
}
