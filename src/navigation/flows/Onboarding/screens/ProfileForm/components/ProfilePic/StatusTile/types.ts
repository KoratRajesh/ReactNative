import type { ReactNode } from 'react';
import type { ImageSourcePropType } from 'react-native';
import type { InnerShadowViewProps } from '@schmoozedating/oasis';

import type states from '../states';

export interface Props {
  picState?: keyof typeof states;
  style?: InnerShadowViewProps['style'];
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
