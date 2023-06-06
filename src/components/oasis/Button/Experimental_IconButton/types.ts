import type { ReactNode } from 'react';

export type Props = {
  icon: ReactNode;
  isDisabled?: boolean;
  isLoading?: boolean;
  testID?: string;
  variant?: 'gradient' | 'ring';
  disabledBackground?: string;
  onPress?: () => void;
};

export type ButtonBackgroundProps = {
  children: ReactNode;
  isDisabled: boolean;
  variant?: 'gradient' | 'ring';
  disabledBackground?: string;
};
