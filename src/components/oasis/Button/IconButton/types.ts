import { ReactNode } from 'react';
import { AccessibilityProps } from 'react-native';

import { colorSchemes } from './colorSchemes';

type ColorScheme = keyof typeof colorSchemes;
type ButtonSize = 'lg' | 'sm';

interface Props extends AccessibilityProps {
  colorScheme?: ColorScheme;
  icon: ReactNode;
  isDisabled?: boolean;
  isLoading?: boolean;
  size?: ButtonSize;
  testID?: string;
  onPress?: () => void;
}

export type { Props, ButtonSize };
