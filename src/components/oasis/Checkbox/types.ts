import { AccessibilityProps } from 'react-native';
import variants from './variant';
import { ReactNode } from 'react';
export type Variant = 'selected' | 'default' | 'intermediate' | 'disabled';
export type VariantColors = AccessibilityProps & {
  borderColor: string;
  borderWidth: number;
  backgroundColor: string;
  hasIcon: boolean;
};

export type Props = {
  variant?: keyof typeof variants;
  onPress: () => void;
  icon?: ReactNode;
};
