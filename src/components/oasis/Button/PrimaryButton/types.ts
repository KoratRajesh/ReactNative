import { JSX, ReactNode } from 'react';
import {
  AccessibilityProps,
  ColorValue,
  StyleProp,
  TextStyle,
  ViewStyle,
} from 'react-native';
import type colorSchemes from './colorSchemes';

type ButtonSize =
  | 'xl'
  | 'lg'
  | 'md'
  | 'm2'
  | 'sm'
  | 'mdStreach'
  | 'lgStreach'
  | 'mdLgStreach';

interface Props extends AccessibilityProps {
  icon?: ReactNode;
  isDisabled?: boolean;
  isLoading?: boolean;
  label: string;
  size?: ButtonSize;
  testID?: string;
  onPress?: () => void;
  variant?: keyof typeof colorSchemes;
  iconPosition?: 'right' | 'left';
  textColor?: ColorValue;
  borderWidth?: number;
  customChild?: JSX.Element;
  progressDuration?: number;
  onTick?: (remaining: number) => void;
  onTimerEnd?: () => void;
  style?: ViewStyle;
  wrapperStyle?: StyleProp<ViewStyle>;
  borderRadius?: number;
  noShadow?: boolean;
  _labelStyle?: StyleProp<TextStyle>;
}

export type { ButtonSize, Props };
