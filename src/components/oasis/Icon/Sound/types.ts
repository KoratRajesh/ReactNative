import type { ColorValue } from 'react-native';

import type { Props as BaseProps } from '../types';

export interface Props extends BaseProps {
  isMuted?: boolean;
}

export interface IconPathProps {
  color?: ColorValue;
  isMuted?: boolean;
}

export type AnimatedIconPathProps = Omit<IconPathProps, 'color'>;
