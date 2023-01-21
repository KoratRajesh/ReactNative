import { ReactElement } from 'react';
import { AccessibilityProps, ColorValue } from 'react-native';

import colorSchemes from './colorSchemes';
import { IconProps } from '../Icon';

export interface Props extends AccessibilityProps {
  colorScheme?: keyof typeof colorSchemes;
  icon?: ReactElement<IconProps>;
  iconPosition?: 'left' | 'right';
  isDisabled?: boolean;
  isSelected: boolean;
  label: string;
  testID?: string;
  onChange?: (isSelected: boolean) => void;
}

export interface ColorValues {
  backgroundColor: ColorValue;
  borderColor: ColorValue;
  contentColor: ColorValue;
}
