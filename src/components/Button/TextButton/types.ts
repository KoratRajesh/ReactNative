import { ReactNode } from 'react';
import { AccessibilityProps, ColorValue } from 'react-native';

import { colorSchemes } from './colorSchemes';

export interface Props extends AccessibilityProps {
  colorScheme?: keyof typeof colorSchemes;
  icon?: ReactNode;
  iconPosition?: 'left' | 'right';
  isDisabled?: boolean;
  size?: 'lg' | 'sm';
  label: string;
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
