import { ReactNode } from 'react';
import { ImageSourcePropType } from 'react-native';

import { states } from '../states';

import { ShadowViewProps } from '@components';

export interface Props {
  picState?: keyof typeof states;
  style?: ShadowViewProps['style'];
}

export interface AnimatedIconProps {
  aspectRatio: number;
  hasMountingDelay?: boolean;
  identifier: string;
  isAnimated?: boolean;
  source: ImageSourcePropType;
  width: number;
}

export interface AnimatedDetailsProps {
  children?: ReactNode;
  hasMountingDelay?: boolean;
  identifier: string;
  title: string;
}
