import type { ReactNode } from 'react';
import type { ColorValue } from 'react-native';

import type { Props as BaseProps } from '../types';

export interface Props extends BaseProps {
  fillColor?: ColorValue;
}

export interface GroupProps {
  children: ReactNode;
  color?: ColorValue;
}

export type IconGProps = GroupProps;
export type AnimatedIconGProps = Omit<IconGProps, 'color'>;
