import { ReactNode } from 'react';
import { AccessibilityProps, ColorValue } from 'react-native';
import type colorSchemes from './colorSchemes';

type ButtonSize = 'lg' | 'md' | 'sm' | 'xs';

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
  showShadow?: boolean;
}

export type { Props, ButtonSize };
