import type { ReactNode } from 'react';

import type colorSchemeColors from './colorSchemes';

export type Props = {
  colorScheme?: keyof typeof colorSchemeColors;
  icon?: ReactNode;
  isDisabled?: boolean;
  isLoading?: boolean;
  label: string;
  testID?: string;
  onPress?: () => void;
};

export type ButtonBackgroundProps = {
  children: ReactNode;
  gradientColors: string[];
  disabledColor: string;
  isDisabled: boolean;
};

export type ColorSchemeColors = {
  backgroundGradientColor: string[];
  contentColor: string;
  disabledContentColor?: string;
  disabledBackgroundColor: string;
};
