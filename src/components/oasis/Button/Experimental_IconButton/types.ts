import type { ReactNode } from 'react';
import { StyleProp, ViewStyle } from 'react-native';

export type Props = {
  icon: ReactNode;
  isDisabled?: boolean;
  isLoading?: boolean;
  testID?: string;
  variant?: 'gradient' | 'ring';
  disabledBackground?: string;
  onPress?: () => void;
  wrapperStyles?: StyleProp<ViewStyle>;
};

export type ButtonBackgroundProps = {
  children: ReactNode;
  isDisabled: boolean;
  variant?: 'gradient' | 'ring';
  disabledBackground?: string;
  wrapperStyles?: StyleProp<ViewStyle>;
};
