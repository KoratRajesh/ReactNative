import type { ColorValue } from 'react-native';
import { Props as BaseProps } from '../types';
export interface Props extends BaseProps {
  fillColor?: ColorValue;
}

export interface IconPathProps {
  color?: ColorValue;
  fillColor?: ColorValue;
}
export type AnimatedIconPathProps = Omit<IconPathProps, 'color'>;
