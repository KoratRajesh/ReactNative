import { ReactElement } from 'react';
import { AccessibilityProps, ColorValue } from 'react-native';

import { IconProps } from '../Icon';
import { colorSchemes } from './colorSchemes';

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
