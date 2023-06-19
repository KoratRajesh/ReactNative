import type { ColorValue } from 'react-native';

export interface IconPathProps {
  color?: ColorValue;
}

export type AnimatedIconPathProps = Omit<IconPathProps, 'color'>;
