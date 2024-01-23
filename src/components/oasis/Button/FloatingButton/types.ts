import type { ReactNode } from 'react';
import type { AccessibilityProps } from 'react-native';

import colorSchemes from './colorSchemes';

export interface Props extends AccessibilityProps {
  colorScheme?: keyof typeof colorSchemes;
  icon: ReactNode;
  label?: string;
  testID?: string;
  variant?: 'default' | 'extended';
  onPress?: () => void;
  colorVariant?: 'solid' | 'gradient';
  hasShadow?: boolean;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  isLoading?: boolean;
  isDisabled?: boolean;
}

export type ButtonBackgroundProps = {
  children: ReactNode;
  gradientColors: string[];
  disabledColor: string;
  isDisabled: boolean;
  size: 'sm' | 'md' | 'lg' | 'xs';
};
