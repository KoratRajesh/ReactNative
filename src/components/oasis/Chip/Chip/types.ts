import type { AccessibilityProps, ColorValue } from 'react-native';

import type { IconProps } from '../../Icon';
import type { ReactElement } from 'react';
import type colorSchemes from './colorSchemes';
import { textVariants } from '@foundation';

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
  textVariant?: keyof typeof textVariants;
  size?: 'sm' | 'md';
  iconColor?: string;
  selectedTextColor?: string;
}

export interface ColorValues {
  backgroundColor: ColorValue;
  borderColor: ColorValue;
  contentColor: ColorValue;
}
