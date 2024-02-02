import type { ReactElement } from 'react';
import type { AccessibilityProps, ColorValue } from 'react-native';

import type colorSchemes from './colorSchemes';
import type { IconProps } from '../../Icon';

export interface Props extends AccessibilityProps {
  colorScheme?: keyof typeof colorSchemes;
  icon?: ReactElement<IconProps>;
  iconPosition?: 'left' | 'right';
  isDisabled?: boolean;
  isSelected: boolean;
  label: string;
  testID?: string;
  onChange?: (isSelected: boolean) => void;
  onPress?: () => void;
  onIconPress?: () => void;
  size?: 'sm' | 'md';
}

export interface ColorValues {
  backgroundColor: ColorValue;
  borderColor: ColorValue;
  contentColor: ColorValue;
}
