import { ReactNode } from 'react';
import { AccessibilityProps } from 'react-native';
import type colorSchemes from './colorSchemes';

type ColorScheme = keyof typeof colorSchemes;

interface Props extends AccessibilityProps {
  colorScheme?: ColorScheme;
  icon: ReactNode;
  isDisabled?: boolean;
  isLoading?: boolean;
  testID?: string;
  onPress?: () => void;
}

export type { Props };
