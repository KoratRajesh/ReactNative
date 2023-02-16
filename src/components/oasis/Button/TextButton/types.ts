import type { ReactNode } from 'react';
import type { AccessibilityProps, ColorValue } from 'react-native';

import type colorSchemes from './colorSchemes';
import type sizes from './sizes';

export interface Props extends AccessibilityProps {
  colorScheme?: keyof typeof colorSchemes;
  icon?: ReactNode;
  iconPosition?: 'left' | 'right';
  isDisabled?: boolean;
  label: string;
  size?: keyof typeof sizes;
  testID?: string;
  onPress?: () => void;
}

export interface ColorSchemes {
  [scheme: string]: {
    defaultBackgroundColor: ColorValue;
    defaultContentColor: ColorValue;
    disabledBackgroundColor: ColorValue;
    disabledContentColor: ColorValue;
    pressedBackgroundColor: ColorValue;
    pressedContentColor: ColorValue;
  };
}
