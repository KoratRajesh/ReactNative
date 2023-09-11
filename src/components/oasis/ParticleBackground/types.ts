import type { ReactNode } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import type { FastImageProps } from 'react-native-fast-image';
type DimensionlessViewStyle = Omit<ViewStyle, 'height' | 'width'>;

export interface Props {
  children?: ReactNode;
  hasHorizontalMotion?: boolean;
  height: number;
  maxParticleSize?: number;
  minParticleSize?: number;
  particleCount?: number;
  particleImageSource: FastImageProps['source'];
  style?: StyleProp<DimensionlessViewStyle>;
  width: number;
}

export interface AnimatedParticleProps {
  hasHorizontalMotion?: boolean;
  imageSource: FastImageProps['source'];
  size: number;
  xRange: number;
  yRange: number;
}
