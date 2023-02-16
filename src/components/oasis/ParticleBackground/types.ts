import type { ReactNode } from 'react';
import type { ImageProps, StyleProp, ViewStyle } from 'react-native';

type DimensionlessViewStyle = Omit<ViewStyle, 'height' | 'width'>;

export interface Props {
  children?: ReactNode;
  hasHorizontalMotion?: boolean;
  height: number;
  maxParticleSize?: number;
  minParticleSize?: number;
  particleCount?: number;
  particleImageSource: ImageProps['source'];
  style?: StyleProp<DimensionlessViewStyle>;
  width: number;
}

export interface AnimatedParticleProps {
  hasHorizontalMotion?: boolean;
  imageSource: ImageProps['source'];
  size: number;
  xRange: number;
  yRange: number;
}
