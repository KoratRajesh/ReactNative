import type { ReactNode } from 'react';
import type { ColorValue } from 'react-native';

export interface Props {
  icon: ReactNode;
  label: string;
  labelColor?: ColorValue;
  onPress: () => void;
  iconPosition?: 'left' | 'right';
}
