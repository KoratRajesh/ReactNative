import { ReactNode } from 'react';
import { AccessibilityProps } from 'react-native';
import type colorSchemes from './colorSchemes';

type ColorScheme = keyof typeof colorSchemes;

type ButtonSize = 'xl' | 'lg' | 'l' | 'md' | 'sm' | 'xxxl';

interface Props extends AccessibilityProps {
  colorScheme?: ColorScheme;
  icon: ReactNode;
  isDisabled?: boolean;
  isLoading?: boolean;
  size?: ButtonSize;
  testID?: string;
  onPress?: () => void;
  withBackground?: boolean;
  showShadow?: boolean;
  hideBorder?: boolean;
  bgColor?: string;
  pressedBg?: string;
  hitSlop?: {
    top: number;
    bottom: number;
    left: number;
    right: number;
  };
}

export type { Props, ButtonSize };
