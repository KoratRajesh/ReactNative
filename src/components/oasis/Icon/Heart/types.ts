import type { ColorValue } from 'react-native';

import type { Props as BaseProps } from '../types';

export interface Props extends BaseProps {
  isFilled?: boolean;
}

export interface PathProps {
  color?: ColorValue;
  fillColor: ColorValue;
}

export type AnimatedPathProps = Omit<PathProps, 'color'>;
